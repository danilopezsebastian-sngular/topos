import { DIFFICULTY, type DifficultyType } from "#src/game/difficulty.ts";
import { STATUS, type StatusType } from "#src/game/status.ts";
import { type ReactiveController, type ReactiveControllerHost } from "lit";

export class GameController implements ReactiveController {
	#host: ReactiveControllerHost;

	constructor(host: ReactiveControllerHost) {
		this.#host = host;
		host.addController(this);
	}

	#difficulty: DifficultyType = DIFFICULTY.easy;
	get difficulty() {
		return this.#difficulty;
	}

	#state: StatusType = STATUS.idle;
	get state() {
		return this.#state;
	}

	#loopTimer: ReturnType<typeof setInterval> | null = null;
	#clearLoopTimer() {
		if (this.#loopTimer) {
			clearInterval(this.#loopTimer);
			this.#loopTimer = null;
		}
	}

	#gameLoop() {
		console.log("GameController loop");
	}

	changeDifficulty(newDifficulty: DifficultyType) {
		this.#difficulty = newDifficulty;
		this.#host.requestUpdate();
	}

	startGame() {
		console.log("GameController started");
		this.#loopTimer = setInterval(
			() => this.#gameLoop(),
			this.#difficulty.intervalMs,
		);
		this.#state = STATUS.running;
		this.#host.requestUpdate();
	}

	pauseGame() {
		console.log("GameController paused");
		this.#clearLoopTimer();
		this.#state = STATUS.paused;
		this.#host.requestUpdate();
	}

	stopGame() {
		console.log("GameController stopped");
		this.#clearLoopTimer();
		this.#state = STATUS.idle;
		this.#host.requestUpdate();
	}

	hostDisconnected() {
		console.log("GameController disconnected from host");
		this.#clearLoopTimer();
	}
}
