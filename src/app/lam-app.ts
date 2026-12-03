import { html, LitElement } from "lit";
import { customElement, state } from "lit/decorators.js";
import { provide } from "@lit/context";

import { AppRouter } from "#src/app/app-router.ts";
import { ROUTES } from "#src/app/routes.ts";
import { globalStateContext, type GlobalStateType } from "#src/state/global.ts";

const LOCAL_STORAGE_PLAYER_NAME_KEY = "playerName";

@customElement("lam-app")
export class LamApp extends LitElement {
	private router = new AppRouter(
		this,
		() => this.globalState?.playerName !== undefined,
	);

	@provide({ context: globalStateContext })
	@state()
	globalState: GlobalStateType = {
		playerName:
			localStorage.getItem(LOCAL_STORAGE_PLAYER_NAME_KEY) ?? undefined,
		navigate: this.router.navigate,
		setPlayerName: (name: string) => {
			this.globalState = { ...this.globalState, playerName: name };
			localStorage.setItem(LOCAL_STORAGE_PLAYER_NAME_KEY, name);
		},
		logout: async () => {
			this.globalState = { ...this.globalState, playerName: undefined };
			localStorage.removeItem(LOCAL_STORAGE_PLAYER_NAME_KEY);
			await this.router.navigate(ROUTES.home, { replace: true });
		},
	};

	render() {
		return html`<header></header>
			<main>${this.router.outlet()}</main>
			<footer></footer>`;
	}
}

declare global {
	interface HTMLElementTagNameMap {
		"lam-app": LamApp;
	}
}
