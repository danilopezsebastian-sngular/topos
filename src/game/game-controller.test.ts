import type { ReactiveControllerHost } from "lit";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DIFFICULTY } from "#src/game/difficulty.ts";
import {
	COUNTDOWN_MS,
	COUNTDOWN_STEP_MS,
	COUNTDOWN_STEPS,
	GameController,
	HIT_VIBRATION_MS,
	TICK_MS,
} from "#src/game/game-controller.ts";
import { HIT_RESULT } from "#src/game/hit.ts";
import { GAME_MODES, LIVES_MODES, TIME_MODES } from "#src/game/modes.ts";
import { STATUS } from "#src/game/status.ts";

const createHost = () =>
	({
		addController: vi.fn(),
		removeController: vi.fn(),
		requestUpdate: vi.fn(),
		updateComplete: Promise.resolve(true),
	}) satisfies ReactiveControllerHost;

// The controller picks a mole's cell from the list of free cells, so a
// random value of 0 always picks the first free one and 0.99 the last one.
const FIRST_FREE_CELL = 0;
const LAST_FREE_CELL = 0.99;

const TICKS_PER_SECOND = 1000 / TICK_MS;

const advanceTicks = (ticks = 1) => vi.advanceTimersByTime(TICK_MS * ticks);

describe("GameController", () => {
	let host: ReturnType<typeof createHost>;
	let game: GameController;
	let random: ReturnType<typeof vi.fn<() => number>>;
	let vibrate: ReturnType<typeof vi.fn<(ms: number) => void>>;

	const moleCells = () => [...game.moles.keys()];
	const startPlaying = () => {
		game.startGame();
		vi.advanceTimersByTime(COUNTDOWN_MS);
	};

	beforeEach(() => {
		vi.useFakeTimers();
		host = createHost();
		random = vi.fn(() => FIRST_FREE_CELL);
		vibrate = vi.fn();
		game = new GameController(host, { random, vibrate });
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it("registers itself with the host", () => {
		expect(host.addController).toHaveBeenCalledWith(game);
	});

	it("starts idle on easy difficulty", () => {
		expect(game.state).toBe(STATUS.idle);
		expect(game.difficulty).toBe(DIFFICULTY.easy);
	});

	it("changes the difficulty and asks the host to update", () => {
		game.changeDifficulty(DIFFICULTY.hard);

		expect(game.difficulty).toBe(DIFFICULTY.hard);
		expect(host.requestUpdate).toHaveBeenCalled();
	});

	describe("lifecycle", () => {
		it("runs a timer while the game is running", () => {
			startPlaying();

			expect(game.state).toBe(STATUS.running);
			expect(vi.getTimerCount()).toBe(1);
			expect(host.requestUpdate).toHaveBeenCalled();
		});

		it("does not create a second timer when started twice", () => {
			startPlaying();
			startPlaying();

			expect(vi.getTimerCount()).toBe(1);
		});

		it("clears the timer when paused", () => {
			startPlaying();
			game.pauseGame();

			expect(game.state).toBe(STATUS.paused);
			expect(vi.getTimerCount()).toBe(0);
		});

		it("resumes with a single timer even if resumed twice", () => {
			startPlaying();
			game.pauseGame();
			game.resumeGame();
			game.resumeGame();

			expect(game.state).toBe(STATUS.running);
			expect(vi.getTimerCount()).toBe(1);
		});

		it("ignores pause and resume when the game is idle", () => {
			game.pauseGame();
			expect(game.state).toBe(STATUS.idle);

			game.resumeGame();
			expect(game.state).toBe(STATUS.idle);
			expect(vi.getTimerCount()).toBe(0);
		});

		it("clears the timer and the moles when stopped", () => {
			startPlaying();
			advanceTicks();
			game.stopGame();

			expect(game.state).toBe(STATUS.idle);
			expect(vi.getTimerCount()).toBe(0);
			expect(game.moles.size).toBe(0);
		});

		it("clears the timer when the host disconnects", () => {
			startPlaying();
			game.hostDisconnected();

			expect(vi.getTimerCount()).toBe(0);
		});

		it("shows a mole on the first tick of a new game after a stop", () => {
			startPlaying();
			advanceTicks(5);
			game.stopGame();

			startPlaying();
			advanceTicks();

			expect(game.moles.size).toBe(1);
		});
	});

	describe("moles", () => {
		it("shows a mole on the first tick", () => {
			startPlaying();

			advanceTicks();

			expect(moleCells()).toEqual([0]);
		});

		it("uses the random function to pick among the free cells", () => {
			random.mockReturnValue(LAST_FREE_CELL);
			startPlaying();

			advanceTicks();

			expect(moleCells()).toEqual([8]);
		});

		it("does not move the moles while paused", () => {
			startPlaying();
			advanceTicks();
			game.pauseGame();

			advanceTicks(game.moleLifetimeTicks * 3);

			expect(moleCells()).toEqual([0]);
		});

		it("replaces the mole when its lifetime is over", () => {
			startPlaying();
			advanceTicks();

			advanceTicks(game.moleLifetimeTicks - 1);
			expect(moleCells()).toEqual([0]);

			advanceTicks();
			expect(moleCells()).toEqual([1]);
		});

		it("never shows the next mole where the previous one was hit", () => {
			startPlaying();
			advanceTicks();
			game.hit(0);

			// by the time the next mole comes out, the hit cooldown is long over
			advanceTicks(game.moleLifetimeTicks);

			expect(game.lastHit).toBeNull();
			expect(moleCells()).toEqual([1]);
		});
	});

	describe("hits", () => {
		beforeEach(() => {
			startPlaying();
			advanceTicks();
			host.requestUpdate.mockClear();
		});

		it("removes the mole when it is hit", () => {
			game.hit(0);

			expect(game.moles.size).toBe(0);
			expect(host.requestUpdate).toHaveBeenCalled();
		});

		it("ignores hits while paused", () => {
			game.pauseGame();
			game.hit(0);

			expect(moleCells()).toEqual([0]);
		});

		it("ignores hits during the miss cooldown", () => {
			game.hit(1);

			advanceTicks(game.missRecoveryTicks - 1);
			game.hit(0);

			expect(moleCells()).toEqual([0]);
		});

		it("accepts hits again once the miss cooldown is over", () => {
			game.hit(1);

			advanceTicks(game.missRecoveryTicks);
			const [nextMole] = moleCells();
			game.hit(nextMole);

			expect(game.lastHit?.result).toBe(HIT_RESULT.hit);
			expect(game.moles.size).toBe(0);
		});

		it("reports a hit with the hit cooldown", () => {
			game.hit(0);

			expect(game.lastHit).toEqual({
				id: 1,
				index: 0,
				result: HIT_RESULT.hit,
				cooldownMs: game.hitRecoveryTicks * TICK_MS,
			});
		});

		it("reports a miss with the miss cooldown", () => {
			game.hit(1);

			expect(game.lastHit).toEqual({
				id: 1,
				index: 1,
				result: HIT_RESULT.miss,
				cooldownMs: game.missRecoveryTicks * TICK_MS,
			});
		});

		it("does not report hits ignored by the cooldown", () => {
			game.hit(1);
			game.hit(0);

			expect(game.lastHit?.id).toBe(1);
			expect(game.lastHit?.index).toBe(1);
		});

		it("forgets the last hit exactly when the cooldown ends", () => {
			game.hit(0);

			advanceTicks(game.hitRecoveryTicks - 1);
			expect(game.lastHit).not.toBeNull();

			host.requestUpdate.mockClear();
			advanceTicks();
			expect(game.lastHit).toBeNull();
			expect(host.requestUpdate).toHaveBeenCalled();
		});

		it("forgets the last hit when the game stops", () => {
			game.hit(0);
			game.stopGame();

			expect(game.lastHit).toBeNull();
		});

		it("keeps the cooldown frozen while paused", () => {
			game.hit(1);
			game.pauseGame();
			advanceTicks(game.missRecoveryTicks * 2);
			game.resumeGame();

			game.hit(0);

			expect(moleCells()).toEqual([0]);
		});
	});

	describe("score", () => {
		beforeEach(() => {
			startPlaying();
			advanceTicks();
		});

		it("adds the difficulty points for each mole hit", () => {
			game.hit(0);

			expect(game.score).toBe(DIFFICULTY.easy.points);
		});

		it("vibrates when a mole is hit", () => {
			game.hit(0);

			expect(vibrate).toHaveBeenCalledExactlyOnceWith(HIT_VIBRATION_MS);
		});

		it("does not vibrate on a miss", () => {
			game.hit(1);

			expect(vibrate).not.toHaveBeenCalled();
		});

		it("does not add points for a miss", () => {
			game.hit(1);

			expect(game.score).toBe(0);
		});

		it("keeps the score when resuming after a pause", () => {
			game.hit(0);
			game.pauseGame();
			game.resumeGame();

			expect(game.score).toBe(DIFFICULTY.easy.points);
		});

		it("resets the score when a new game starts", () => {
			game.hit(0);
			game.stopGame();
			startPlaying();

			expect(game.score).toBe(0);
		});
	});

	describe("time mode", () => {
		const gameTicks = TIME_MODES.time30 * TICKS_PER_SECOND;

		it("counts down the remaining seconds", () => {
			startPlaying();
			expect(game.remainingSeconds).toBe(TIME_MODES.time30);

			advanceTicks(TICKS_PER_SECOND);
			expect(game.remainingSeconds).toBe(TIME_MODES.time30 - 1);
		});

		it("finishes when the time is over", () => {
			startPlaying();

			advanceTicks(gameTicks - 1);
			expect(game.state).toBe(STATUS.running);

			advanceTicks();
			expect(game.state).toBe(STATUS.finished);
			expect(game.remainingSeconds).toBe(0);
			expect(game.moles.size).toBe(0);
			expect(vi.getTimerCount()).toBe(0);
		});

		it("can start a new game after finishing", () => {
			startPlaying();
			advanceTicks(gameTicks);

			startPlaying();

			expect(game.state).toBe(STATUS.running);
			expect(game.remainingSeconds).toBe(TIME_MODES.time30);
		});
	});

	describe("lives mode", () => {
		beforeEach(() => {
			game.changeGameMode(GAME_MODES.lives);
			startPlaying();
			advanceTicks();
		});

		it("loses a life for each mole that escapes", () => {
			advanceTicks(game.moleLifetimeTicks);

			expect(game.remainingLives).toBe(LIVES_MODES.lives3 - 1);
		});

		it("does not lose a life when the mole is hit", () => {
			game.hit(0);

			advanceTicks(game.moleLifetimeTicks);

			expect(game.remainingLives).toBe(LIVES_MODES.lives3);
		});

		it("finishes when there are no lives left", () => {
			advanceTicks(LIVES_MODES.lives3 * game.moleLifetimeTicks - 1);
			expect(game.state).toBe(STATUS.running);

			advanceTicks();
			expect(game.remainingLives).toBe(0);
			expect(game.state).toBe(STATUS.finished);
			expect(vi.getTimerCount()).toBe(0);
		});

		it("does not finish when the time of the time mode is over", () => {
			const hitEveryMole = () => game.hit(moleCells()[0]);
			for (let second = 0; second < TIME_MODES.time30; second++) {
				hitEveryMole();
				advanceTicks(TICKS_PER_SECOND);
			}

			expect(game.state).toBe(STATUS.running);
		});
	});

	describe("countdown", () => {
		const countdownTicks = COUNTDOWN_MS / TICK_MS;

		it("counts down before the game starts", () => {
			game.startGame();

			expect(game.state).toBe(STATUS.countdown);
			expect(game.countdownStep).toBe(COUNTDOWN_STEPS);

			vi.advanceTimersByTime(COUNTDOWN_STEP_MS);
			expect(game.countdownStep).toBe(COUNTDOWN_STEPS - 1);
		});

		it("shows no moles until the countdown is over", () => {
			game.startGame();

			advanceTicks(countdownTicks - 1);
			expect(game.state).toBe(STATUS.countdown);
			expect(game.moles.size).toBe(0);

			advanceTicks();
			expect(game.state).toBe(STATUS.running);

			advanceTicks();
			expect(moleCells()).toEqual([0]);
		});

		it("does not spend game time during the countdown", () => {
			game.startGame();
			advanceTicks(countdownTicks);

			expect(game.remainingSeconds).toBe(TIME_MODES.time30);
		});

		it("ignores pauses and settings during the countdown", () => {
			game.startGame();
			game.pauseGame();
			game.changeDifficulty(DIFFICULTY.hard);

			expect(game.state).toBe(STATUS.countdown);
			expect(game.difficulty).toBe(DIFFICULTY.easy);
		});

		it("can be stopped during the countdown", () => {
			game.startGame();
			game.stopGame();

			expect(game.state).toBe(STATUS.idle);
			expect(vi.getTimerCount()).toBe(0);
		});
	});

	describe("time limit and lives", () => {
		it("uses the chosen time limit", () => {
			game.changeTimeLimit(TIME_MODES.time60);
			expect(game.remainingSeconds).toBe(TIME_MODES.time60);

			startPlaying();
			advanceTicks(TIME_MODES.time60 * TICKS_PER_SECOND - 1);
			expect(game.state).toBe(STATUS.running);

			advanceTicks();
			expect(game.state).toBe(STATUS.finished);
		});

		it("uses the chosen number of lives", () => {
			game.changeGameMode(GAME_MODES.lives);
			game.changeMaxLives(LIVES_MODES.lives5);
			expect(game.remainingLives).toBe(LIVES_MODES.lives5);

			startPlaying();
			advanceTicks(1 + LIVES_MODES.lives5 * game.moleLifetimeTicks);

			expect(game.remainingLives).toBe(0);
			expect(game.state).toBe(STATUS.finished);
		});

		it("ignores time limit and lives changes while the game is running", () => {
			startPlaying();
			game.changeTimeLimit(TIME_MODES.time90);
			game.changeMaxLives(LIVES_MODES.lives10);

			expect(game.timeLimit).toBe(TIME_MODES.time30);
			expect(game.maxLives).toBe(LIVES_MODES.lives3);
		});
	});

	describe("settings while playing", () => {
		it("ignores difficulty changes while the game is running", () => {
			startPlaying();
			game.changeDifficulty(DIFFICULTY.hard);

			expect(game.difficulty).toBe(DIFFICULTY.easy);
		});

		it("ignores mode changes while the game is paused", () => {
			startPlaying();
			game.pauseGame();
			game.changeGameMode(GAME_MODES.lives);

			expect(game.gameMode).toBe(GAME_MODES.time);
		});
	});
});
