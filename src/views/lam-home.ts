import { css, html, LitElement } from "lit";
import { customElement } from "lit/decorators.js";
import { consume } from "@lit/context";

import { ROUTES } from "#src/app/routes.ts";
import { globalStateContext, type GlobalStateType } from "#src/state/global.ts";

import "#src/components/lam-player-form/lam-player-form.ts";

import type { LamPlayerFormSubmitEventType } from "#src/components/lam-player-form/lam-player-form.ts";

@customElement("lam-home")
export class LamHome extends LitElement {
	static styles = css`
		:host {
			display: block;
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
		return html`<h1>Home</h1>
			<lam-player-form
				@lam-player-form-submit=${this.handlePlayerFormSubmit}
			></lam-player-form>`;
	}
}

declare global {
	interface HTMLElementTagNameMap {
		"lam-home": LamHome;
	}
}
