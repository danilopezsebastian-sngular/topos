import { globalStateContext, type GlobalStateType } from "#src/state/global.ts";
import { consume } from "@lit/context";
import { LitElement, css, html } from "lit";
import { customElement } from "lit/decorators.js";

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

	render() {
		return html`<h1>Game</h1>
			<p>Player: ${this.globalState?.playerName}</p>
			<button @click=${this.handleSwitchPlayer}>Switch Player</button>`;
	}
}

declare global {
	interface HTMLElementTagNameMap {
		"lam-game": LamGame;
	}
}
