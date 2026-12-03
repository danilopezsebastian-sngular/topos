import type { ReactiveControllerHost } from "lit";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DIFFICULTY } from "#src/game/difficulty.ts";
import { GameController, TICK_MS } from "#src/game/game-controller.ts";
import { HIT_RESULT } from "#src/game/hit.ts";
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

const advanceTicks = (ticks = 1) => vi.advanceTimersByTime(TICK_MS * ticks);

describe("GameController", () => {
	let host: ReturnType<typeof createHost>;
	let game: GameController;
	let random: ReturnType<typeof vi.fn<() => number>>;

	const moleCells = () => [...game.moles.keys()];

	beforeEach(() => {
		vi.useFakeTimers();
		host = createHost();
		random = vi.fn(() => FIRST_FREE_CELL);
		game = new GameController(host, random);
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
			game.startGame();

			expect(game.state).toBe(STATUS.running);
			expect(vi.getTimerCount()).toBe(1);
			expect(host.requestUpdate).toHaveBeenCalled();
		});

		it("does not create a second timer when started twice", () => {
			game.startGame();
			game.startGame();

			expect(vi.getTimerCount()).toBe(1);
		});

		it("clears the timer when paused", () => {
			game.startGame();
			game.pauseGame();

			expect(game.state).toBe(STATUS.paused);
			expect(vi.getTimerCount()).toBe(0);
		});

		it("resumes with a single timer even if resumed twice", () => {
			game.startGame();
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
			game.startGame();
			advanceTicks();
			game.stopGame();

			expect(game.state).toBe(STATUS.idle);
			expect(vi.getTimerCount()).toBe(0);
			expect(game.moles.size).toBe(0);
		});

		it("clears the timer when the host disconnects", () => {
			game.startGame();
			game.hostDisconnected();

			expect(vi.getTimerCount()).toBe(0);
		});

		it("shows a mole on the first tick of a new game after a stop", () => {
			game.startGame();
			advanceTicks(5);
			game.stopGame();

			game.startGame();
			advanceTicks();

			expect(game.moles.size).toBe(1);
		});
	});

	describe("moles", () => {
		it("shows a mole on the first tick", () => {
			game.startGame();

			advanceTicks();

			expect(moleCells()).toEqual([0]);
		});

		it("uses the random function to pick among the free cells", () => {
			random.mockReturnValue(LAST_FREE_CELL);
			game.startGame();

			advanceTicks();

			expect(moleCells()).toEqual([8]);
		});

		it("does not move the moles while paused", () => {
			game.startGame();
			advanceTicks();
			game.pauseGame();

			advanceTicks(game.moleLifetimeTicks * 3);

			expect(moleCells()).toEqual([0]);
		});

		it("replaces the mole when its lifetime is over", () => {
			game.startGame();
			advanceTicks();

			advanceTicks(game.moleLifetimeTicks - 1);
			expect(moleCells()).toEqual([0]);

			advanceTicks();
			expect(moleCells()).toEqual([1]);
		});

		it("never shows the next mole where the previous one was hit", () => {
			game.startGame();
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
			game.startGame();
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

	it.todo("keeps the score when resuming after a pause");
	it.todo("ignores difficulty changes while the game is running");
});
