import { css, html, LitElement, nothing } from "lit";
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
				height: 100dvh;
			}

			.screen {
				box-sizing: border-box;
				height: 100%;
				max-width: 32rem;
				margin-inline: auto;
				display: flex;
				flex-direction: column;
				gap: var(--lam-space-3);
				padding-block: max(var(--lam-space-3), env(safe-area-inset-top))
					max(var(--lam-space-3), env(safe-area-inset-bottom));
				padding-inline: max(var(--lam-space-3), env(safe-area-inset-left))
					max(var(--lam-space-3), env(safe-area-inset-right));
			}

			.visually-hidden {
				position: absolute;
				width: 1px;
				height: 1px;
				overflow: hidden;
				clip-path: inset(50%);
				white-space: nowrap;
			}

			.top-bar {
				display: flex;
				align-items: center;
				justify-content: space-between;
				gap: var(--lam-space-2);
			}

			.player {
				margin: 0;
				font-weight: 800;
				overflow: hidden;
				text-overflow: ellipsis;
				white-space: nowrap;
			}

			.settings {
				display: grid;
				gap: var(--lam-space-2);
			}

			.board-area {
				flex: 1;
				min-height: 0;
				container-type: size;
				display: grid;
				place-items: center;
			}

			.controls {
				display: flex;
				flex-wrap: wrap;
				align-items: center;
				justify-content: center;
				gap: var(--lam-space-2);
				min-height: 3rem;
			}

			.controls p {
				margin: 0;
				font-weight: 800;
			}

			.countdown {
				font-size: 2.5rem;
				line-height: 1;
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

		return html`<div class="screen">
			<h1 class="visually-hidden">Game</h1>
			<div class="top-bar">
				<p class="player">Player: ${this.globalState?.playerName}</p>
				<button class="secondary small" @click=${this.handleSwitchPlayer}>
					Switch Player
				</button>
			</div>
			${
				isPlaying
					? nothing
					: html`<div class="settings">
							<lam-mode-selector
								.currentMode=${this.game.gameMode}
								.timeLimit=${this.game.timeLimit}
								.maxLives=${this.game.maxLives}
								@lam-mode-change=${(e: LamModeChangeEventType) => this.game.changeGameMode(e.detail.mode)}
								@lam-time-limit-change=${(e: LamTimeLimitChangeEventType) => this.game.changeTimeLimit(e.detail.timeLimit)}
								@lam-max-lives-change=${(e: LamMaxLivesChangeEventType) => this.game.changeMaxLives(e.detail.maxLives)}
							></lam-mode-selector>
							<lam-difficulty-selector
								.difficulty=${this.game.difficulty}
								@lam-difficulty-change=${(e: LamDifficultyChangeEventType) => this.game.changeDifficulty(e.detail.difficulty)}
							></lam-difficulty-selector>
						</div>`
			}
			<lam-game-status
				.mode=${this.game.gameMode}
				.score=${this.game.score}
				.remainingSeconds=${this.game.remainingSeconds}
				.remainingLives=${this.game.remainingLives}
			></lam-game-status>
			<div class="board-area">
				<lam-game-board
					size=${this.game.boardSize}
					.moles=${this.game.moles}
					.lastHit=${this.game.lastHit}
					?paused=${this.game.state === STATUS.paused}
					@lam-game-board-hit=${(e: LamGameBoardHitEventType) => this.game.hit(e.detail.index)}
				></lam-game-board>
			</div>
			<div class="controls">${this.renderControls()}</div>
		</div>`;
	}
}

declare global {
	interface HTMLElementTagNameMap {
		"lam-game": LamGame;
	}
}
