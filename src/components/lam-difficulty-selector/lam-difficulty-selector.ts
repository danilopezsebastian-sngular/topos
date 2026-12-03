import { css, html, LitElement, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";

import { DIFFICULTY, type DifficultyType } from "#src/game/difficulty.ts";
import { formStyles } from "#src/styles/shared.ts";

@customElement("lam-difficulty-selector")
export class LamDifficultySelector extends LitElement {
	static styles = [
		formStyles,
		css`
			:host {
				display: block;
			}
		`,
	];

	@property({ attribute: false })
	difficulty!: DifficultyType;

	@property({ type: Boolean })
	disabled = false;

	private handleDifficultyChange(difficulty: DifficultyType) {
		const customEvent = new CustomEvent("lam-difficulty-change", {
			detail: { difficulty },
			bubbles: true,
			composed: true,
		});
		this.dispatchEvent(customEvent);
	}

	render() {
		return html`
			<fieldset ?disabled=${this.disabled}>
				<legend>Difficulty</legend>
				${Object.values(DIFFICULTY).map((difficulty) =>
					difficulty === DIFFICULTY.debug && !import.meta.env.DEV
						? nothing
						: html`<label>
								<input
									@change=${() => this.handleDifficultyChange(difficulty)}
									type="radio"
									name="difficulty"
									?checked=${this.difficulty === difficulty}
								/>
								${difficulty.label}
							</label>`,
				)}
			</fieldset>
		`;
	}
}

export type LamDifficultyChangeEventType = CustomEvent<{
	difficulty: DifficultyType;
}>;

declare global {
	interface HTMLElementTagNameMap {
		"lam-difficulty-selector": LamDifficultySelector;
	}
	interface HTMLElementEventMap {
		"lam-difficulty-change": LamDifficultyChangeEventType;
	}
}
