import { LitElement, css, html } from "lit";
import { customElement } from "lit/decorators.js";

@customElement("lam-game")
export class LamGame extends LitElement {
	static styles = css`
		:host {
			display: block;
		}
	`;

	render() {
		return html`<h1>Game</h1>`;
	}
}

declare global {
	interface HTMLElementTagNameMap {
		"lam-game": LamGame;
	}
}
