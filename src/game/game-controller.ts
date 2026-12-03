import { type ReactiveController, type ReactiveControllerHost } from "lit";

import { DIFFICULTY, type DifficultyType } from "#src/game/difficulty.ts";
import { HIT_RESULT, type HitType } from "#src/game/hit.ts";
import {
	GAME_MODES,
	LIVES_MODES,
	TIME_MODES,
	type GameModeType,
	type LivesModeType,
	type TimeModeType,
} from "#src/game/modes.ts";
import { STATUS, type StatusType } from "#src/game/status.ts";

export const TICK_MS = 50;
const TICKS_PER_SECOND = 1000 / TICK_MS;
/** The countdown shows 3, 2, 1, each number for less than a second. */
export const COUNTDOWN_STEPS = 3;
export const COUNTDOWN_STEP_MS = 600;
export const COUNTDOWN_MS = COUNTDOWN_STEPS * COUNTDOWN_STEP_MS;
const TICKS_PER_COUNTDOWN_STEP = COUNTDOWN_STEP_MS / TICK_MS;
export const HIT_VIBRATION_MS = 50;

type CellIndex = number;
type UntilTick = number;
/** Returns a number in [0, 1), like Math.random. */
type RandomFn = () => number;
type VibrateFn = (ms: number) => void;

const vibrateDevice: VibrateFn = (ms) => {
	if ("vibrate" in navigator) {
		navigator.vibrate(ms);
	}
};

export class GameController implements ReactiveController {
	#host: ReactiveControllerHost;
	#difficulty: DifficultyType = DIFFICULTY.easy;
	#state: StatusType = STATUS.idle;
	#tickTimer: ReturnType<typeof setInterval> | null = null;
	#moles: Map<CellIndex, UntilTick> = new Map();
	#boardSize: number = 3;
	#tickCounter: number = 0;
	#nextMoleAt: number = 0;
	#hitRecoveryUntil: number = 0;
	#lastHit: HitType | null = null;
	#hitCount: number = 0;
	#lastMoleIndex: CellIndex | null = null;
	#random: RandomFn;
	#vibrate: VibrateFn;
	#gameMode: GameModeType = GAME_MODES.time;
	#timeLimit: TimeModeType = TIME_MODES.time30;
	#maxLives: LivesModeType = LIVES_MODES.lives3;
	#score: number = 0;
	#countdownTicksLeft: number = 0;
	#endsAt: UntilTick = this.#timeLimit * TICKS_PER_SECOND;
	#remainingLives: number = this.#maxLives;

	/** `random` and `vibrate` can be replaced in tests. */
	constructor(
		host: ReactiveControllerHost,
		{
			random = Math.random,
			vibrate = vibrateDevice,
		}: { random?: RandomFn; vibrate?: VibrateFn } = {},
	) {
		this.#host = host;
		this.#random = random;
		this.#vibrate = vibrate;
		host.addController(this);
	}

	get difficulty() {
		return this.#difficulty;
	}

	get state() {
		return this.#state;
	}

	get boardSize() {
		return this.#boardSize;
	}

	get moles(): ReadonlyMap<number, number> {
		return this.#moles;
	}

	get lastHit(): HitType | null {
		return this.#lastHit;
	}

	get moleLifetimeTicks() {
		return this.#difficulty.intervalMs / TICK_MS;
	}

	get hitRecoveryTicks() {
		return Math.ceil(this.moleLifetimeTicks / 2);
	}

	get missRecoveryTicks() {
		return this.moleLifetimeTicks;
	}

	get gameMode() {
		return this.#gameMode;
	}

	get timeLimit() {
		return this.#timeLimit;
	}

	get maxLives() {
		return this.#maxLives;
	}

	get score() {
		return this.#score;
	}

	get remainingSeconds() {
		return Math.ceil(
			Math.max(0, this.#endsAt - this.#tickCounter) / TICKS_PER_SECOND,
		);
	}

	get remainingLives() {
		return this.#remainingLives;
	}

	/** The number the countdown shows: 3, 2 and then 1. */
	get countdownStep() {
		return Math.ceil(this.#countdownTicksLeft / TICKS_PER_COUNTDOWN_STEP);
	}

	get #isPlaying() {
		return (
			this.#state === STATUS.countdown ||
			this.#state === STATUS.running ||
			this.#state === STATUS.paused
		);
	}

	changeDifficulty(newDifficulty: DifficultyType) {
		if (this.#isPlaying) {
			return;
		}
		this.#difficulty = newDifficulty;
		this.#host.requestUpdate();
	}

	startGame() {
		if (this.#isPlaying) {
			return;
		}

		this.#resetCounters();
		this.#nextMoleAt = 0;
		this.#hitRecoveryUntil = 0;
		this.#lastHit = null;
		this.#lastMoleIndex = null;
		this.#moles = new Map();
		this.#state = STATUS.countdown;
		this.#countdownTicksLeft = COUNTDOWN_STEPS * TICKS_PER_COUNTDOWN_STEP;
		this.#score = 0;

		this.#tickTimer = setInterval(() => this.#tick(), TICK_MS);
		this.#host.requestUpdate();
	}

	pauseGame() {
		if (this.#state !== STATUS.running) {
			return;
		}

		this.#clearTickTimer();
		this.#state = STATUS.paused;
		this.#host.requestUpdate();
	}

	resumeGame() {
		if (this.#state !== STATUS.paused) {
			return;
		}

		this.#tickTimer = setInterval(() => this.#tick(), TICK_MS);
		this.#state = STATUS.running;
		this.#host.requestUpdate();
	}

	stopGame() {
		this.#clearTickTimer();
		this.#state = STATUS.idle;
		this.#moles = new Map();
		this.#lastHit = null;
		this.#host.requestUpdate();
	}

	hit(index: number) {
		if (
			this.#state !== STATUS.running ||
			this.#hitRecoveryUntil > this.#tickCounter
		) {
			return;
		}

		const isHit = this.#moles.has(index);
		if (isHit) {
			this.#moles = new Map(this.#moles);
			this.#moles.delete(index);
			this.#score += this.#difficulty.points;
			this.#vibrate(HIT_VIBRATION_MS);
		}

		// the hits must have cooldown, whether they are successful or not, to avoid spamming the hit button
		const recoveryTicks = isHit
			? this.hitRecoveryTicks
			: this.missRecoveryTicks;
		this.#hitRecoveryUntil = this.#tickCounter + recoveryTicks;
		this.#lastHit = {
			id: ++this.#hitCount,
			index,
			result: isHit ? HIT_RESULT.hit : HIT_RESULT.miss,
			cooldownMs: recoveryTicks * TICK_MS,
		};

		this.#host.requestUpdate();
	}

	changeGameMode(newGameMode: GameModeType) {
		if (this.#isPlaying) {
			return;
		}
		this.#gameMode = newGameMode;
		this.#resetCounters();
		this.#host.requestUpdate();
	}

	changeTimeLimit(newTimeLimit: TimeModeType) {
		if (this.#isPlaying) {
			return;
		}
		this.#timeLimit = newTimeLimit;
		this.#resetCounters();
		this.#host.requestUpdate();
	}

	changeMaxLives(newMaxLives: LivesModeType) {
		if (this.#isPlaying) {
			return;
		}
		this.#maxLives = newMaxLives;
		this.#resetCounters();
		this.#host.requestUpdate();
	}

	hostDisconnected() {
		this.#clearTickTimer();
	}

	#resetCounters() {
		this.#tickCounter = 0;
		this.#endsAt = this.#timeLimit * TICKS_PER_SECOND;
		this.#remainingLives = this.#maxLives;
	}

	#clearTickTimer() {
		if (this.#tickTimer) {
			clearInterval(this.#tickTimer);
			this.#tickTimer = null;
		}
	}

	#tick() {
		if (this.#state === STATUS.countdown) {
			this.#tickCountdown();
			return;
		}

		this.#tickCounter++;

		const molesCreated = this.#createMole();
		const molesEscaped = this.#escapeMoles();
		const hitRecovered = this.#clearRecoveredHit();

		if (this.#gameMode === GAME_MODES.lives) {
			this.#remainingLives = Math.max(0, this.#remainingLives - molesEscaped);
		}

		if (this.#isOver()) {
			this.#finishGame();
			return;
		}

		const secondChanged =
			this.#gameMode === GAME_MODES.time &&
			(this.#endsAt - this.#tickCounter) % TICKS_PER_SECOND === 0;

		if (molesCreated || molesEscaped > 0 || hitRecovered || secondChanged) {
			this.#host.requestUpdate();
		}
	}

	#tickCountdown() {
		this.#countdownTicksLeft--;
		if (this.#countdownTicksLeft === 0) {
			this.#state = STATUS.running;
		}
		if (this.#countdownTicksLeft % TICKS_PER_COUNTDOWN_STEP === 0) {
			this.#host.requestUpdate();
		}
	}

	#isOver() {
		if (this.#gameMode === GAME_MODES.lives) {
			return this.#remainingLives === 0;
		}
		return this.#tickCounter >= this.#endsAt;
	}

	#finishGame() {
		this.#clearTickTimer();
		this.#state = STATUS.finished;
		this.#moles = new Map();
		this.#lastHit = null;
		this.#host.requestUpdate();
	}

	#clearRecoveredHit() {
		if (!this.#lastHit || this.#tickCounter < this.#hitRecoveryUntil) {
			return false;
		}
		this.#lastHit = null;
		return true;
	}

	#escapeMoles() {
		const escaped = [...this.#moles]
			.filter(([, expiresAt]) => this.#tickCounter >= expiresAt)
			.map(([index]) => index);
		if (escaped.length === 0) {
			return 0;
		}
		this.#moles = new Map(this.#moles);
		escaped.forEach((index) => this.#moles.delete(index));
		return escaped.length;
	}

	#createMole() {
		if (this.#tickCounter < this.#nextMoleAt) {
			return false;
		}
		this.#nextMoleAt =
			this.#tickCounter + this.#difficulty.intervalMs / TICK_MS;

		// A new mole never appears where the previous one was (hit or escaped),
		// nor under the effects of the last hit.
		const freeCells: CellIndex[] = [];
		for (let i = 0; i < this.#boardSize * this.#boardSize; i++) {
			if (
				i !== this.#lastMoleIndex &&
				i !== this.#lastHit?.index &&
				!this.#moles.has(i)
			) {
				freeCells.push(i);
			}
		}
		if (freeCells.length === 0) {
			return false;
		}
		const randomIndex =
			freeCells[Math.floor(this.#random() * freeCells.length)];
		this.#lastMoleIndex = randomIndex;

		this.#moles = new Map(this.#moles);
		this.#moles.set(
			randomIndex,
			this.#tickCounter + this.#difficulty.intervalMs / TICK_MS,
		);

		return true;
	}
}
