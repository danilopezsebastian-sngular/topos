import { globalStateContext, type GlobalStateType } from "#src/state/global.ts";
import { consume } from "@lit/context";
import { LitElement, css, html } from "lit";
import { customElement } from "lit/decorators.js";
import type { LamDifficultyChangeEventType } from "#src/components/lam-difficulty-selector/lam-difficulty-selector.ts";
import { GameController } from "#src/game/game-controller.ts";
import { STATUS } from "#src/game/status.ts";
import "#src/components/lam-difficulty-selector/lam-difficulty-selector.ts";
import "#src/components/lam-game-board/lam-game-board.ts";
import type { LamGameBoardHitEventType } from "#src/components/lam-game-board/lam-game-board.ts";
import { choose } from "lit/directives/choose.js";

@customElement("lam-game")
export class LamGame extends LitElement {
	static styles = css`
		:host {
			display: block;
		}
	`;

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
				STATUS.running,
				() =>
					html`<button @click=${() => this.game.pauseGame()}>PAUSE</button>
						<button @click=${() => this.game.stopGame()}>STOP</button>`,
			],
			[
				STATUS.paused,
				() =>
					html`<button @click=${() => this.game.resumeGame()}>RESUME</button>
						<button @click=${() => this.game.stopGame()}>STOP</button>`,
			],
		])}`;
	}

	render() {
		return html`<h1>Game</h1>
			<p>Player: ${this.globalState?.playerName}</p>
			<lam-difficulty-selector
				@lam-difficulty-change=${(e: LamDifficultyChangeEventType) => this.game.changeDifficulty(e.detail.difficulty)}
				.difficulty=${this.game.difficulty}
				?disabled=${this.game.state !== STATUS.idle}
			></lam-difficulty-selector>
			<button @click=${this.handleSwitchPlayer}>Switch Player</button>
			${this.renderControls()}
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
