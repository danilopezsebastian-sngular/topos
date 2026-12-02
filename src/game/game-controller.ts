import { DIFFICULTY, type DifficultyType } from "#src/game/difficulty.ts";
import { HIT_RESULT, type HitType } from "#src/game/hit.ts";
import { STATUS, type StatusType } from "#src/game/status.ts";
import { type ReactiveController, type ReactiveControllerHost } from "lit";

export const TICK_MS = 50;
// DEBUG: the game is too fast, so we slow it down to 1000ms per tick
// const TICK_MS = 1000;

type CellIndex = number;
type UntilTick = number;
/** Returns a number in [0, 1), like Math.random. */
type RandomFn = () => number;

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

	/** `random` can be replaced in tests to decide where each mole appears. */
	constructor(host: ReactiveControllerHost, random: RandomFn = Math.random) {
		this.#host = host;
		this.#random = random;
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

	changeDifficulty(newDifficulty: DifficultyType) {
		this.#difficulty = newDifficulty;
		this.#host.requestUpdate();
	}

	startGame() {
		if (this.#state !== STATUS.idle) {
			return;
		}

		// Initial state
		this.#tickCounter = 0;
		this.#nextMoleAt = 0;
		this.#hitRecoveryUntil = 0;
		this.#lastHit = null;
		this.#lastMoleIndex = null;
		this.#moles = new Map();
		this.#state = STATUS.running;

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

	hostDisconnected() {
		this.#clearTickTimer();
	}

	#clearTickTimer() {
		if (this.#tickTimer) {
			clearInterval(this.#tickTimer);
			this.#tickTimer = null;
		}
	}

	#tick() {
		this.#tickCounter++;

		const molesCreated = this.#createMole();
		const molesEscaped = this.#escapeMoles();
		const hitRecovered = this.#clearRecoveredHit();

		if (molesCreated || molesEscaped || hitRecovered) {
			this.#host.requestUpdate();
		}
	}

	#clearRecoveredHit() {
		if (!this.#lastHit || this.#tickCounter < this.#hitRecoveryUntil) {
			return false;
		}
		this.#lastHit = null;
		return true;
	}

	#escapeMoles() {
		let molesEscaped = false;
		this.#moles.forEach((value, index) => {
			if (this.#tickCounter >= value) {
				if (!molesEscaped) {
					this.#moles = new Map(this.#moles);
					molesEscaped = true;
				}
				this.#moles.delete(index);
			}
		});
		return molesEscaped;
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
