import { css, html, LitElement, nothing, type PropertyValues } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { keyed } from "lit/directives/keyed.js";

import { GAME_MODES, type GameModeType } from "#src/game/modes.ts";

@customElement("lam-game-status")
export class LamGameStatus extends LitElement {
	static styles = css`
		:host {
			position: relative;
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

		.value {
			display: inline-block;
		}

		.value.bump {
			animation: bump 250ms ease-out;
		}

		.gain {
			position: absolute;
			right: var(--lam-space-4);
			bottom: 100%;
			z-index: 1;
			font-size: 1.5rem;
			font-weight: 900;
			color: var(--lam-color-accent);
			-webkit-text-stroke: 2px var(--lam-color-outline);
			paint-order: stroke fill;
			pointer-events: none;
			animation: float-up 700ms ease-out forwards;
		}

		@keyframes bump {
			from {
				transform: scale(1.4);
				color: var(--lam-color-primary);
			}
		}

		@keyframes float-up {
			from {
				opacity: 1;
				transform: translateY(20%);
			}
			to {
				opacity: 0;
				transform: translateY(-60%);
			}
		}

		@media (prefers-reduced-motion: reduce) {
			.value.bump {
				animation: none;
			}

			.gain {
				display: none;
			}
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

	/** Points won with the last hit, shown floating over the score. */
	@state()
	private gain = 0;

	/** Changes on every gain, so keyed() restarts the animations. */
	@state()
	private gainId = 0;

	willUpdate(changed: PropertyValues<this>) {
		if (!changed.has("score")) {
			return;
		}
		const previous = changed.get("score") ?? this.score;
		if (this.score > previous) {
			this.gain = this.score - previous;
			this.gainId += 1;
		} else if (this.score < previous) {
			this.gain = 0;
		}
	}

	render() {
		const value = html`<span class=${this.gainId > 0 ? "value bump" : "value"}>
			${this.score}
		</span>`;
		const gain = html`<span class="gain" aria-hidden="true"
			>+${this.gain}</span
		>`;

		return html`
			${
				this.mode === GAME_MODES.time
					? html`<span>Time: ${this.remainingSeconds}s</span>`
					: html`<span>Lives: ${this.remainingLives}</span>`
			}
			<span>Score: ${keyed(this.gainId, value)}</span>
			${this.gain > 0 ? keyed(this.gainId, gain) : nothing}
		`;
	}
}

declare global {
	interface HTMLElementTagNameMap {
		"lam-game-status": LamGameStatus;
	}
}
