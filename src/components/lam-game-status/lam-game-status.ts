import { css, html, LitElement, nothing, type PropertyValues } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { keyed } from "lit/directives/keyed.js";

import heartEmpty from "#src/assets/sprites/heart_empty.svg";
import heart from "#src/assets/sprites/heart.svg";
import { GAME_MODES, type GameModeType } from "#src/game/modes.ts";

@customElement("lam-game-status")
export class LamGameStatus extends LitElement {
	static styles = css`
		:host {
			position: relative;
			display: flex;
			align-items: flex-end;
			justify-content: space-between;
			gap: var(--lam-space-4);
			padding-inline: var(--lam-space-2);
		}

		.stat {
			display: grid;
			gap: var(--lam-space-1);
			margin: 0;
		}

		.stat.score {
			justify-items: end;
		}

		.label {
			font-size: 0.8rem;
			font-weight: 900;
			letter-spacing: 0.08em;
			text-transform: uppercase;
			color: var(--lam-color-surface);
			text-shadow:
				0 2px 0 var(--lam-color-outline),
				0 0 2px var(--lam-color-outline),
				0 0 4px var(--lam-color-outline);
		}

		/* Big numbers, drawn like the PAUSED and GAME OVER titles. */
		.value {
			display: inline-block;
			font-size: 2rem;
			font-weight: 900;
			line-height: 1;
			font-variant-numeric: tabular-nums;
			color: var(--lam-color-accent);
			-webkit-text-stroke: 2px var(--lam-color-outline);
			paint-order: stroke fill;
			text-shadow: 0 3px 0 var(--lam-color-outline);
		}

		.value.bump {
			animation: bump 250ms ease-out;
		}

		.hearts {
			display: flex;
			flex-wrap: wrap;
			gap: 2px;
		}

		.hearts img {
			display: block;
			width: 1.75rem;
			height: auto;
		}

		/* Up to 10 hearts still fit in one row on a small phone. */
		.hearts.many img {
			width: 1.1rem;
		}

		/* The animation starts when a heart gets the class, that is, when
		   that life is lost. */
		.hearts img.lost {
			animation: lose 400ms ease-out;
		}

		.gain {
			position: absolute;
			right: var(--lam-space-2);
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

		@keyframes lose {
			from {
				transform: scale(1.6) rotate(-15deg);
			}
			50% {
				transform: scale(0.8) rotate(10deg);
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
			.value.bump,
			.hearts img.lost {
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

	@property({ type: Number })
	maxLives = 0;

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

	private renderLimit() {
		if (this.mode === GAME_MODES.time) {
			return html`<p class="stat">
				<span class="label">Time</span>
				<span class="value">${this.remainingSeconds}s</span>
			</p>`;
		}

		const hearts = Array.from({ length: this.maxLives }, (_, i) =>
			i < this.remainingLives
				? html`<img src=${heart} alt="" />`
				: html`<img class="lost" src=${heartEmpty} alt="" />`,
		);
		return html`<p class="stat">
			<span class="label">Lives</span>
			<span
				class=${this.maxLives > 5 ? "hearts many" : "hearts"}
				role="img"
				aria-label="${this.remainingLives} of ${this.maxLives} lives left"
			>
				${hearts}
			</span>
		</p>`;
	}

	render() {
		const value = html`<span class=${this.gainId > 0 ? "value bump" : "value"}>
			${this.score}
		</span>`;
		const gain = html`<span class="gain" aria-hidden="true"
			>+${this.gain}</span
		>`;

		return html`
			${this.renderLimit()}
			<p class="stat score">
				<span class="label">Score</span>
				${keyed(this.gainId, value)}
			</p>
			${this.gain > 0 ? keyed(this.gainId, gain) : nothing}
		`;
	}
}

declare global {
	interface HTMLElementTagNameMap {
		"lam-game-status": LamGameStatus;
	}
}
