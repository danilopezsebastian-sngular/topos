import { css, html, LitElement } from "lit";
import { customElement } from "lit/decorators.js";
import { consume } from "@lit/context";

import { ROUTES } from "#src/app/routes.ts";
import moleFull from "#src/assets/sprites/mole_5_full.png";
import { globalStateContext, type GlobalStateType } from "#src/state/global.ts";

import "#src/components/lam-player-form/lam-player-form.ts";

import type { LamPlayerFormSubmitEventType } from "#src/components/lam-player-form/lam-player-form.ts";

@customElement("lam-home")
export class LamHome extends LitElement {
	static styles = css`
		:host {
			box-sizing: border-box;
			min-height: 100dvh;
			display: grid;
			place-items: center;
			padding: var(--lam-space-4);
		}

		.card {
			box-sizing: border-box;
			width: min(100%, 24rem);
			display: grid;
			gap: var(--lam-space-3);
			padding: var(--lam-space-6);
			text-align: center;
			background-color: var(--lam-color-surface-strong);
			border: var(--lam-border-width) solid var(--lam-color-outline);
			border-radius: var(--lam-radius-lg);
			box-shadow: var(--lam-shadow-raised);
		}

		img {
			width: 9rem;
			height: auto;
			margin-inline: auto;
		}

		h1 {
			margin: 0;
			font-size: 2.5rem;
			font-weight: 900;
			line-height: 1;
			color: var(--lam-color-primary);
		}

		p {
			margin: 0;
			color: var(--lam-color-text-muted);
		}

		lam-player-form {
			text-align: start;
		}
	`;

	@consume({ context: globalStateContext, subscribe: true })
	globalState?: GlobalStateType;

	private async handlePlayerFormSubmit(event: LamPlayerFormSubmitEventType) {
		const { playerName } = event.detail;
		if (this.globalState) {
			this.globalState.setPlayerName(playerName);
			await this.globalState.navigate(ROUTES.game);
		}
	}

	render() {
		return html`<div class="card">
			<img src=${moleFull} alt="" draggable="false" />
			<h1>Lit-a-mole</h1>
			<p>Whack as many moles as you can.</p>
			<lam-player-form
				@lam-player-form-submit=${this.handlePlayerFormSubmit}
			></lam-player-form>
		</div>`;
	}
}

declare global {
	interface HTMLElementTagNameMap {
		"lam-home": LamHome;
	}
}
