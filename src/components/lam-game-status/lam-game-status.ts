import { css, html, LitElement } from "lit";
import { customElement, property } from "lit/decorators.js";

import { GAME_MODES, type GameModeType } from "#src/game/modes.ts";

@customElement("lam-game-status")
export class LamGameStatus extends LitElement {
	static styles = css`
		:host {
			display: flex;
			justify-content: space-between;
			gap: 1rem;
			padding: var(--lam-space-2) var(--lam-space-4);
			font-weight: 800;
			font-size: 1.1rem;
			background-color: var(--lam-color-surface-strong);
			border: var(--lam-border-width) solid var(--lam-color-outline);
			border-radius: var(--lam-radius-md);
		}
	`;

	@property({ attribute: false })
	mode: GameModeType = GAME_MODES.time;

	@property({ type: Number })
	score = 0;

	@property({ type: Number })
	remainingSeconds = 0;

	@property({ type: Number })
	remainingLives = 0;

	render() {
		return html`
			${
				this.mode === GAME_MODES.time
					? html`<span>Time: ${this.remainingSeconds}s</span>`
					: html`<span>Lives: ${this.remainingLives}</span>`
			}
			<span>Score: ${this.score}</span>
		`;
	}
}

declare global {
	interface HTMLElementTagNameMap {
		"lam-game-status": LamGameStatus;
	}
}
