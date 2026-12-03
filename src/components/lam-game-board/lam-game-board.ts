import { css, html, LitElement, nothing, unsafeCSS } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { classMap } from "lit/directives/class-map.js";
import { keyed } from "lit/directives/keyed.js";
import { styleMap } from "lit/directives/style-map.js";

import board from "#src/assets/backgrounds/board.avif";
import hammerCursor from "#src/assets/sprites/hammer_cursor_64.png";
import hammerCursorStrike from "#src/assets/sprites/hammer_cursor_strike_64.png";
import hammerStrike from "#src/assets/sprites/hammer_strike.png";
import holeBack from "#src/assets/sprites/hole_back.png";
import holeFront from "#src/assets/sprites/hole_front.png";
import missSheet from "#src/assets/sprites/miss_spritesheet_5x512.png";
import moleHit from "#src/assets/sprites/mole_hit.png";
import mole from "#src/assets/sprites/mole.png";
import powSheet from "#src/assets/sprites/pow_spritesheet_5x512.png";
import { HIT_RESULT, type HitType } from "#src/game/hit.ts";

/** How long the hammer takes to come down. The rest of the cooldown it spends going back up. */
const STRIKE_MS = 120;

/** How far down the mole sprite goes to be fully hidden inside the hole. */
const HIDDEN_OFFSET = unsafeCSS("74%");

@customElement("lam-game-board")
export class LamGameBoard extends LitElement {
	static styles = css`
		:host {
			display: block;
			width: min(100cqw, 100cqh);
		}

		/* The board sprite fades into the grass at the edges. Its clear area is
		   the central 84%, so the holes sit 8% inside each side. */
		.board {
			display: grid;
			grid-template-columns: repeat(var(--board-size), 1fr);
			gap: var(--lam-board-gap, 2%);
			padding: 8%;
			background: url(${unsafeCSS(board)}) center / 100% 100% no-repeat;
		}

		.cell {
			position: relative;
			aspect-ratio: 1;
			border: 0;
			padding: 0;
			font: inherit;
			background: url(${unsafeCSS(holeBack)}) center / contain no-repeat;
			touch-action: manipulation;
			-webkit-tap-highlight-color: transparent;
			user-select: none;
		}

		/* The front lip of the hole, drawn over the mole so it looks like it
		   comes out of the ground. */
		.cell::after {
			content: "";
			position: absolute;
			inset: 0;
			z-index: 1;
			background: url(${unsafeCSS(holeFront)}) center / contain no-repeat;
			pointer-events: none;
		}

		.cell:focus-visible {
			outline: 3px solid var(--lam-color-focus);
			outline-offset: 2px;
			border-radius: var(--lam-radius-md);
			box-shadow: 0 0 0 2px var(--lam-color-focus-halo);
		}

		@media (hover: hover) and (pointer: fine) {
			.cell {
				cursor:
					url(${unsafeCSS(hammerCursor)}) 19 61,
					pointer;
			}

			.cell:active {
				cursor:
					url(${unsafeCSS(hammerCursorStrike)}) 19 61,
					pointer;
			}
		}

		/* The mole moves inside a box clipped at the middle of the hole
		   (75.8% of the sprite), so the part below it is never seen. */
		.mole {
			position: absolute;
			inset: 0;
			clip-path: inset(0 0 24.2% 0);
			pointer-events: none;
		}

		.cell img {
			display: block;
			width: 100%;
			height: auto;
			pointer-events: none;
		}

		.mole.up img {
			animation: mole-up 120ms ease-out;
		}

		@keyframes mole-up {
			from {
				transform: translateY(${HIDDEN_OFFSET});
			}
		}

		/* The mole that was hit: dazed for the first half of the cooldown,
		   going down for the second half. */
		.mole.dazed img {
			animation: mole-down calc(var(--cooldown) / 2) ease-in
				calc(var(--cooldown) / 2) forwards;
		}

		@keyframes mole-down {
			to {
				transform: translateY(${HIDDEN_OFFSET});
			}
		}

		/* Everything drawn for the last hit. It sits above the neighbouring cells
		   (the hammer sticks out of its own cell) and never catches clicks. */
		.fx {
			position: absolute;
			inset: 0;
			z-index: 2;
			pointer-events: none;
		}

		.fx > * {
			position: absolute;
		}

		:host([paused]) .cell * {
			animation-play-state: paused;
		}

		/* Hammer: a quick strike, then it rises slowly while the cooldown lasts.
		   The second animation has a delay and no backwards fill, so it only
		   takes over the transform once the strike is done. */
		.hammer {
			/* puts the hammer face (29%, 95% of the sprite) on the mole's head */
			left: 21%;
			top: -33%;
			/* the end of the handle, where the hand would hold it */
			transform-origin: 85% 68%;
			animation:
				hammer-strike ${STRIKE_MS}ms ease-in,
				hammer-recover calc(var(--cooldown) - ${STRIKE_MS}ms) ease-out
					${STRIKE_MS}ms forwards;
		}

		@keyframes hammer-strike {
			from {
				transform: rotate(70deg);
			}
			to {
				transform: rotate(0deg);
			}
		}

		@keyframes hammer-recover {
			from {
				transform: rotate(0deg);
				opacity: 1;
			}
			to {
				transform: rotate(55deg);
				opacity: 0.35;
			}
		}

		/* Sprite sheets with 5 frames in a row: background-position-x goes
		   0% → 25% → 50% → 75% → 100%, one step per frame, and 125% leaves
		   the box empty. */
		.pow,
		.miss {
			inset: -15%;
			background-repeat: no-repeat;
			background-size: 500% 100%;
		}

		/* POW: about 60 ms per frame, then gone. */
		.pow {
			background-image: url(${unsafeCSS(powSheet)});
			animation: pow 300ms steps(5) forwards;
		}

		/* MISS: frames 0-1, hold frame 2 while the cooldown lasts, and play
		   frames 3-4 right before it ends. */
		.miss {
			background-image: url(${unsafeCSS(missSheet)});
			background-position-x: 50%;
			animation:
				miss-in 160ms steps(2) backwards,
				miss-out 160ms steps(2) calc(var(--cooldown) - 160ms) forwards;
		}

		@keyframes pow {
			from {
				background-position-x: 0%;
			}
			to {
				background-position-x: 125%;
			}
		}

		@keyframes miss-in {
			from {
				background-position-x: 0%;
			}
			to {
				background-position-x: 50%;
			}
		}

		@keyframes miss-out {
			from {
				background-position-x: 75%;
			}
			to {
				background-position-x: 125%;
			}
		}

		@media (prefers-reduced-motion: reduce) {
			.mole img {
				animation: none !important;
			}

			.hammer,
			.pow,
			.miss {
				animation: fade var(--cooldown) linear forwards;
			}

			.pow,
			.miss {
				background-position-x: 25%;
			}

			@keyframes fade {
				to {
					opacity: 0;
				}
			}
		}
	`;

	@property({ type: Number })
	size = 3;

	@property({ attribute: false })
	moles?: ReadonlyMap<number, number> = undefined;

	@property({ attribute: false })
	lastHit: HitType | null = null;

	/** Freezes the hit animations, the same way the game freezes the cooldown. */
	@property({ type: Boolean, reflect: true })
	paused = false;

	/** The only cell reachable with Tab ("roving tabindex"): the board is a
	 * single tab stop, and the arrow keys move between its cells. */
	@state()
	private activeIndex = 0;

	willUpdate() {
		this.activeIndex = Math.min(this.activeIndex, this.size * this.size - 1);
	}

	/** Focusing the board focuses its active cell. */
	override focus(options?: FocusOptions) {
		const cells = this.renderRoot.querySelectorAll<HTMLElement>(".cell");
		cells[this.activeIndex]?.focus(options);
	}

	private cellHit(index: number) {
		const customEvent = new CustomEvent("lam-game-board-hit", {
			detail: { index },
			bubbles: true,
			composed: true,
		});
		this.dispatchEvent(customEvent);
	}

	private onPointerDown(event: PointerEvent, index: number) {
		// Prevent the button from being focused, so the hammer doesn't get stuck
		// on the screen when the user clicks and drags outside of the button.
		event.preventDefault();
		// Playing with the pointer drops the keyboard focus and its outline.
		// The cell becomes the active one, so Tab comes back to it.
		this.activeIndex = index;
		if (this.renderRoot instanceof ShadowRoot) {
			const focused = this.renderRoot.activeElement;
			if (focused instanceof HTMLElement) {
				focused.blur();
			}
		}
		if (event.button === 0) {
			this.cellHit(index);
		}
	}

	/** Cells are hit with Enter only: Space is the game's pause shortcut. A
	 * button clicks itself with Space when the key goes up, so both keydown
	 * and keyup are cancelled. The event still bubbles up to the game. */
	private onKeyUp(event: KeyboardEvent) {
		if (event.key === " ") {
			event.preventDefault();
		}
	}

	private onKeyDown(event: KeyboardEvent, index: number) {
		if (event.key === " ") {
			event.preventDefault();
			return;
		}
		const next = this.neighbour(index, event.key);
		if (next === null) {
			return;
		}
		event.preventDefault();
		this.activeIndex = next;
		this.renderRoot.querySelectorAll<HTMLElement>(".cell")[next]?.focus();
	}

	/** The cell next to `index` in the arrow's direction, staying inside the board. */
	private neighbour(index: number, key: string) {
		const row = Math.floor(index / this.size);
		const column = index % this.size;
		const last = this.size - 1;
		switch (key) {
			case "ArrowUp":
				return row > 0 ? index - this.size : index;
			case "ArrowDown":
				return row < last ? index + this.size : index;
			case "ArrowLeft":
				return column > 0 ? index - 1 : index;
			case "ArrowRight":
				return column < last ? index + 1 : index;
			default:
				return null;
		}
	}

	private onClick(event: MouseEvent, index: number) {
		if (event.detail === 0) {
			this.cellHit(index);
		}
	}

	private renderHit(hit: HitType) {
		const isHit = hit.result === HIT_RESULT.hit;
		const cooldown = styleMap({ "--cooldown": `${hit.cooldownMs}ms` });
		const effects = html`${
				isHit
					? html`<div class="mole dazed" style=${cooldown}>
							<img src=${moleHit} alt="" draggable="false" />
						</div>`
					: nothing
			}
			<div class="fx" style=${cooldown}>
				<div class=${classMap({ pow: isHit, miss: !isHit })}></div>
				<img class="hammer" src=${hammerStrike} alt="" draggable="false" />
			</div>`;

		// A new id means a new hit: keyed() throws away the old elements so the
		// animations start again, even when the same cell is hit twice in a row.
		return keyed(hit.id, effects);
	}

	render() {
		return html`
			<div
				class="board"
				role="group"
				aria-label="Board"
				style=${styleMap({ "--board-size": this.size })}
			>
				${Array.from(
					{ length: this.size * this.size },
					(_, i) =>
						html`<button
							class="cell"
							@pointerdown=${(e: PointerEvent) => this.onPointerDown(e, i)}
							@click=${(e: MouseEvent) => this.onClick(e, i)}
							@keydown=${(e: KeyboardEvent) => this.onKeyDown(e, i)}
							@keyup=${this.onKeyUp}
							@focus=${() => (this.activeIndex = i)}
							tabindex=${i === this.activeIndex ? 0 : -1}
							aria-label=${this.moles?.has(i) ? "Mole" : "Empty hole"}
							type="button"
						>
							${
								this.moles?.has(i)
									? html`<div class="mole up">
											<img src=${mole} alt="" draggable="false" />
										</div>`
									: nothing
							}
							${
								this.lastHit?.index === i
									? this.renderHit(this.lastHit)
									: nothing
							}
						</button>`,
				)}
			</div>
		`;
	}
}

export type LamGameBoardHitEventType = CustomEvent<{ index: number }>;

declare global {
	interface HTMLElementTagNameMap {
		"lam-game-board": LamGameBoard;
	}
	interface HTMLElementEventMap {
		"lam-game-board-hit": LamGameBoardHitEventType;
	}
}
