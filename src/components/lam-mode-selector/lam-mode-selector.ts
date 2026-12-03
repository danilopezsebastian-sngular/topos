import { css, html, LitElement } from "lit";
import { customElement, property } from "lit/decorators.js";

import { GAME_MODES, type GameModeType } from "#src/game/modes.ts";

@customElement("lam-mode-selector")
export class LamModeSelector extends LitElement {
	static styles = css`
		:host {
			display: block;
		}
	`;

	@property({ type: Boolean })
	disabled = false;

	@property({ attribute: false })
	currentMode!: GameModeType;

	private handleModeChange(mode: string) {
		const customEvent = new CustomEvent("lam-mode-change", {
			detail: { mode },
			bubbles: true,
			composed: true,
		});
		this.dispatchEvent(customEvent);
	}

	render() {
		return html`
			<fieldset ?disabled=${this.disabled}>
				<legend>Game Mode</legend>
				${Object.values(GAME_MODES).map(
					(mode) =>
						html`<label
							><input
								@change=${() => this.handleModeChange(mode)}
								type="radio"
								name="game-mode"
								?checked=${this.currentMode === mode}
							/>${mode}</label
						>`,
				)}
			</fieldset>
		`;
	}
}

export type LamModeChangeEventType = CustomEvent<{ mode: GameModeType }>;

declare global {
	interface HTMLElementTagNameMap {
		"lam-mode-selector": LamModeSelector;
	}
	interface HTMLElementEventMap {
		"lam-mode-change": LamModeChangeEventType;
	}
}
