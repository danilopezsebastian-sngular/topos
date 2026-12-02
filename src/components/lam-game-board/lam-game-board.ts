import { LitElement, css, html, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { styleMap } from "lit/directives/style-map.js";
import moleFull from "#src/assets/sprites/mole_5_full.png";

@customElement("lam-game-board")
export class LamGameBoard extends LitElement {
	static styles = css`
		:host {
			display: block;
			width: min(100%, 70vh);
			margin-inline: auto;
		}

		.board {
			display: grid;
			grid-template-columns: repeat(var(--board-size), 1fr);
			gap: var(--lam-board-gap, 6px);
		}

		.cell {
			aspect-ratio: 1;
			border-radius: 8px;
			background-color: var(--lam-board-cell-color, #ddd);
		}

		.mole img {
			width: 100%;
			height: auto;
		}
	`;

	@property({ type: Number })
	size = 3;

	@property({ attribute: false })
	moles?: ReadonlyMap<number, number> = undefined;

	private cellHit(index: number) {
		const customEvent = new CustomEvent("lam-game-board-hit", {
			detail: { index },
			bubbles: true,
			composed: true,
		});
		this.dispatchEvent(customEvent);
	}

	render() {
		return html`
			<div class="board" style=${styleMap({ "--board-size": this.size })}>
				${Array.from(
					{ length: this.size * this.size },
					(_, i) =>
						html`<div class="cell" @click=${() => this.cellHit(i)}>
							${this.moles?.has(i) ? html`<div class="mole"><img src="${moleFull}" alt="" draggable="false" /></div>` : nothing}
						</div>`,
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
