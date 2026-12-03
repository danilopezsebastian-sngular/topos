import { css, html, LitElement } from "lit";
import { customElement } from "lit/decorators.js";
import { choose } from "lit/directives/choose.js";
import { consume } from "@lit/context";

import type { LamDifficultyChangeEventType } from "#src/components/lam-difficulty-selector/lam-difficulty-selector.ts";
import type { LamGameBoardHitEventType } from "#src/components/lam-game-board/lam-game-board.ts";
import type {
	LamMaxLivesChangeEventType,
	LamModeChangeEventType,
	LamTimeLimitChangeEventType,
} from "#src/components/lam-mode-selector/lam-mode-selector.ts";
import { GameController } from "#src/game/game-controller.ts";
import { STATUS } from "#src/game/status.ts";
import { globalStateContext, type GlobalStateType } from "#src/state/global.ts";
import { buttonStyles } from "#src/styles/shared.ts";

import "#src/components/lam-difficulty-selector/lam-difficulty-selector.ts";
import "#src/components/lam-game-board/lam-game-board.ts";
import "#src/components/lam-game-status/lam-game-status.ts";
import "#src/components/lam-mode-selector/lam-mode-selector.ts";

@customElement("lam-game")
export class LamGame extends LitElement {
	static styles = [
		buttonStyles,
		css`
			:host {
				display: block;
			}

			.countdown {
				font-size: 3rem;
				font-weight: bold;
				margin: 0;
			}
		`,
	];

	@consume({ context: globalStateContext, subscribe: true })
	globalState?: GlobalStateType;

	private async handleSwitchPlayer() {
		await this.globalState?.logout();
	}

	private game = new GameController(this);

	renderControls() {
		return html`${choose(this.game.state, [
			[
				STATUS.idle,
				() =>
					html`<button @click=${() => this.game.startGame()}>START!</button>`,
			],
			[
				STATUS.countdown,
				() =>
					html`<p class="countdown">${this.game.countdownSeconds}</p>
						<button class="secondary" @click=${() => this.game.stopGame()}>
							STOP
						</button>`,
			],
			[
				STATUS.running,
				() =>
					html`<button class="secondary" @click=${() => this.game.pauseGame()}>
							PAUSE
						</button>
						<button class="secondary" @click=${() => this.game.stopGame()}>
							STOP
						</button>`,
			],
			[
				STATUS.paused,
				() =>
					html`<button @click=${() => this.game.resumeGame()}>RESUME</button>
						<button class="secondary" @click=${() => this.game.stopGame()}>
							STOP
						</button>`,
			],
			[
				STATUS.finished,
				() =>
					html`<p>GAME OVER! Final score: ${this.game.score}</p>
						<button @click=${() => this.game.startGame()}>PLAY AGAIN</button>`,
			],
		])}`;
	}

	render() {
		const isPlaying =
			this.game.state === STATUS.countdown ||
			this.game.state === STATUS.running ||
			this.game.state === STATUS.paused;

		return html`<h1>Game</h1>
			<p>Player: ${this.globalState?.playerName}</p>
			<lam-mode-selector
				.currentMode=${this.game.gameMode}
				.timeLimit=${this.game.timeLimit}
				.maxLives=${this.game.maxLives}
				@lam-mode-change=${(e: LamModeChangeEventType) => this.game.changeGameMode(e.detail.mode)}
				@lam-time-limit-change=${(e: LamTimeLimitChangeEventType) => this.game.changeTimeLimit(e.detail.timeLimit)}
				@lam-max-lives-change=${(e: LamMaxLivesChangeEventType) => this.game.changeMaxLives(e.detail.maxLives)}
				?disabled=${isPlaying}
			>
			</lam-mode-selector>
			<lam-difficulty-selector
				@lam-difficulty-change=${(e: LamDifficultyChangeEventType) => this.game.changeDifficulty(e.detail.difficulty)}
				.difficulty=${this.game.difficulty}
				?disabled=${isPlaying}
			></lam-difficulty-selector>
			<button class="secondary" @click=${this.handleSwitchPlayer}>
				Switch Player
			</button>
			${this.renderControls()}
			<lam-game-status
				.mode=${this.game.gameMode}
				.score=${this.game.score}
				.remainingSeconds=${this.game.remainingSeconds}
				.remainingLives=${this.game.remainingLives}
			></lam-game-status>
			<lam-game-board
				size=${this.game.boardSize}
				.moles=${this.game.moles}
				.lastHit=${this.game.lastHit}
				?paused=${this.game.state === STATUS.paused}
				@lam-game-board-hit=${(e: LamGameBoardHitEventType) => this.game.hit(e.detail.index)}
			></lam-game-board> `;
	}
}

declare global {
	interface HTMLElementTagNameMap {
		"lam-game": LamGame;
	}
}
