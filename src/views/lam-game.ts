import { globalStateContext, type GlobalStateType } from "#src/state/global.ts";
import { consume } from "@lit/context";
import { LitElement, css, html } from "lit";
import { customElement } from "lit/decorators.js";
import "#src/components/lam-difficulty-selector/lam-difficulty-selector.ts";
import type { LamDifficultyChangeEventType } from "#src/components/lam-difficulty-selector/lam-difficulty-selector.ts";
import { GameController } from "#src/game/game-controller.ts";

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

	render() {
		return html`<h1>Game</h1>
			<p>Player: ${this.globalState?.playerName}</p>
			<lam-difficulty-selector
				@lam-difficulty-change=${(e: LamDifficultyChangeEventType) => this.game.changeDifficulty(e.detail.difficulty)}
				.difficulty=${this.game.difficulty}
				disabled
			></lam-difficulty-selector>
			<button @click=${this.handleSwitchPlayer}>Switch Player</button>`;
	}
}

declare global {
	interface HTMLElementTagNameMap {
		"lam-game": LamGame;
	}
}
