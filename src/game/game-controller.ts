import { DIFFICULTY, type DifficultyType } from "#src/game/difficulty.ts";
import { STATUS, type StatusType } from "#src/game/status.ts";
import { type ReactiveController, type ReactiveControllerHost } from "lit";

export const TICK_MS = 50;
// DEBUG: the game is too fast, so we slow it down to 100ms per tick
// const TICK_MS = 1000;

export class GameController implements ReactiveController {
	#host: ReactiveControllerHost;
	#difficulty: DifficultyType = DIFFICULTY.easy;
	#state: StatusType = STATUS.idle;
	#tickTimer: ReturnType<typeof setInterval> | null = null;
	#moles: Map<number, number> = new Map();
	#boardSize: number = 3;
	#tickCounter: number = 0;
	#nextMoleAt: number = 0;
	#hitRecoveryUntil: number = 0;

	constructor(host: ReactiveControllerHost) {
		this.#host = host;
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

	get moleLifetimeTicks() {
		return this.#difficulty.intervalMs / TICK_MS;
	}

	get hitRecoveryTicks() {
		return this.moleLifetimeTicks / 2;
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
		this.#host.requestUpdate();
	}

	hit(index: number) {
		if (
			this.#state !== STATUS.running ||
			this.#hitRecoveryUntil > this.#tickCounter
		) {
			return;
		}

		// the hits must have cooldown, wether they are successful or not, to avoid spamming the hit button
		if (this.#moles.has(index)) {
			this.#moles = new Map(this.#moles);
			this.#moles.delete(index);
			this.#hitRecoveryUntil = this.#tickCounter + this.hitRecoveryTicks;
		} else {
			this.#hitRecoveryUntil = this.#tickCounter + this.missRecoveryTicks;
		}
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

		// first create new moles, then remove the ones that have escaped, so that a new mole can't be created at the same index as an escaped one in the same tick
		const molesCreated = this.#createMole();
		const molesEscaped = this.#escapeMoles();

		if (molesCreated || molesEscaped) {
			this.#host.requestUpdate();
		}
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

		if (this.#moles.size >= this.#boardSize * this.#boardSize) {
			return false;
		}
		let randomIndex: number;
		do {
			randomIndex = Math.floor(
				Math.random() * this.#boardSize * this.#boardSize,
			);
		} while (this.#moles.has(randomIndex));

		this.#moles = new Map(this.#moles);
		this.#moles.set(
			randomIndex,
			this.#tickCounter + this.#difficulty.intervalMs / TICK_MS,
		);

		return true;
	}
}
