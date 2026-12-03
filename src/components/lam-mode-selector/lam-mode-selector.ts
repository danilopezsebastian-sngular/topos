import { css, html, LitElement } from "lit";
import { customElement, property } from "lit/decorators.js";

import {
	GAME_MODE_LABELS,
	GAME_MODES,
	LIVES_MODES,
	TIME_MODES,
	type GameModeType,
	type LivesModeType,
	type TimeModeType,
} from "#src/game/modes.ts";
import { formStyles } from "#src/styles/shared.ts";

@customElement("lam-mode-selector")
export class LamModeSelector extends LitElement {
	static styles = [
		formStyles,
		css`
			:host {
				display: block;
			}
		`,
	];

	@property({ type: Boolean })
	disabled = false;

	@property({ attribute: false })
	currentMode!: GameModeType;

	@property({ attribute: false })
	timeLimit: TimeModeType = TIME_MODES.time30;

	@property({ attribute: false })
	maxLives: LivesModeType = LIVES_MODES.lives3;

	private emit(type: string, detail: object) {
		this.dispatchEvent(
			new CustomEvent(type, { detail, bubbles: true, composed: true }),
		);
	}

	private renderTimeLimits() {
		return Object.values(TIME_MODES).map(
			(timeLimit) =>
				html`<label
					><input
						@change=${() => this.emit("lam-time-limit-change", { timeLimit })}
						type="radio"
						name="time-limit"
						?checked=${this.timeLimit === timeLimit}
					/>${timeLimit}s</label
				>`,
		);
	}

	private renderMaxLives() {
		return Object.values(LIVES_MODES).map(
			(maxLives) =>
				html`<label
					><input
						@change=${() => this.emit("lam-max-lives-change", { maxLives })}
						type="radio"
						name="max-lives"
						?checked=${this.maxLives === maxLives}
					/>${maxLives} lives</label
				>`,
		);
	}

	render() {
		return html`
			<fieldset ?disabled=${this.disabled}>
				<legend>Game Mode</legend>
				<div>
					${Object.values(GAME_MODES).map(
						(mode) =>
							html`<label
								><input
									@change=${() => this.emit("lam-mode-change", { mode })}
									type="radio"
									name="game-mode"
									?checked=${this.currentMode === mode}
								/>${GAME_MODE_LABELS[mode]}</label
							>`,
					)}
				</div>
				<div>
					${
						this.currentMode === GAME_MODES.time
							? this.renderTimeLimits()
							: this.renderMaxLives()
					}
				</div>
			</fieldset>
		`;
	}
}

export type LamModeChangeEventType = CustomEvent<{ mode: GameModeType }>;
export type LamTimeLimitChangeEventType = CustomEvent<{
	timeLimit: TimeModeType;
}>;
export type LamMaxLivesChangeEventType = CustomEvent<{
	maxLives: LivesModeType;
}>;

declare global {
	interface HTMLElementTagNameMap {
		"lam-mode-selector": LamModeSelector;
	}
	interface HTMLElementEventMap {
		"lam-mode-change": LamModeChangeEventType;
		"lam-time-limit-change": LamTimeLimitChangeEventType;
		"lam-max-lives-change": LamMaxLivesChangeEventType;
	}
}
