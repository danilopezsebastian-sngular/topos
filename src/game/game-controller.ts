import { DIFFICULTY, type DifficultyType } from "#src/game/difficulty.ts";
import { type ReactiveController, type ReactiveControllerHost } from "lit";

export class GameController implements ReactiveController {
	private host: ReactiveControllerHost;

	constructor(host: ReactiveControllerHost) {
		this.host = host;
		host.addController(this);
	}

	#difficulty: DifficultyType = DIFFICULTY.easy;
	get difficulty() {
		return this.#difficulty;
	}

	changeDifficulty(newDifficulty: DifficultyType) {
		this.#difficulty = newDifficulty;
		this.host.requestUpdate();
	}

	hostConnected() {
		console.log("GameController connected to host");
	}
}
