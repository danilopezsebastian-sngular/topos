import { css, html, LitElement, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";

import { buttonStyles, formStyles } from "#src/styles/shared.ts";

@customElement("lam-player-form")
export class LamPlayerForm extends LitElement {
	static styles = [
		buttonStyles,
		formStyles,
		css`
			:host {
				display: block;
			}

			form {
				display: flex;
				flex-wrap: wrap;
				gap: var(--lam-space-2);
			}

			input {
				flex: 1 1 10rem;
			}

			p {
				margin-block: var(--lam-space-2) 0;
				color: var(--lam-color-text-muted);
				font-size: 0.9rem;
			}
		`,
	];

	@state()
	private trimmedName = "";

	@property({ type: Number, attribute: "min-length" })
	minLength = 3;

	@property({ type: Number, attribute: "max-length" })
	maxLength = 10;

	private handleInputChange(event: Event) {
		if (!(event.currentTarget instanceof HTMLInputElement)) {
			return;
		}
		const input = event.currentTarget;
		this.trimmedName = input.value.trim();
	}

	private validateName() {
		const trimmedName = this.trimmedName;
		if (
			trimmedName.length < this.minLength ||
			trimmedName.length > this.maxLength
		) {
			return false;
		}
		return true;
	}

	private handleSubmit(event: Event) {
		event.preventDefault();
		const customEvent = new CustomEvent("lam-player-form-submit", {
			detail: { playerName: this.trimmedName },
			bubbles: true,
			composed: true,
		});
		this.dispatchEvent(customEvent);
	}

	render() {
		return html`
			<form @submit=${this.handleSubmit}>
				<input
					type="text"
					name="name"
					placeholder="Name"
					maxlength=${this.maxLength}
					@input=${this.handleInputChange}
				/>
				<button id="submit" type="submit" ?disabled=${!this.validateName()}>
					START
				</button>
			</form>
			${
				!this.validateName()
					? html`<p>
							Please enter a valid name between ${this.minLength} and
							${this.maxLength} characters.
						</p>`
					: nothing
			}
		`;
	}
}

export type LamPlayerFormSubmitEventType = CustomEvent<{ playerName: string }>;

declare global {
	interface HTMLElementTagNameMap {
		"lam-player-form": LamPlayerForm;
	}
	interface HTMLElementEventMap {
		"lam-player-form-submit": LamPlayerFormSubmitEventType;
	}
}
