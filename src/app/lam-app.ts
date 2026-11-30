import { LitElement, html } from "lit";
import { customElement, state } from "lit/decorators.js";
import { provide } from "@lit/context";
import { globalStateContext, type GlobalStateType } from "#src/state/global.ts";
import "#src/views/lam-home.ts";
import "#src/views/lam-game.ts";
import { Router } from "@lit-labs/router/router.js";

@customElement("lam-app")
export class LamApp extends LitElement {
	private router = new Router(this, [
		{
			path: `${import.meta.env.BASE_URL}`,
			render: () => html`<lam-home></lam-home>`,
		},
		{
			path: `${import.meta.env.BASE_URL}game`,
			render: () => html`<lam-game></lam-game>`,
		},
		{
			path: "/*",
			enter: async () => {
				await this.globalState.navigate(`${import.meta.env.BASE_URL}`, {
					replace: true,
				});
				return false;
			},
		},
	]);

	@provide({ context: globalStateContext })
	@state()
	globalState: GlobalStateType = {
		playerName: "",
		navigate: async (path: string, options?: { replace: boolean }) => {
			if (options?.replace) {
				history.replaceState(null, "", path);
			} else {
				history.pushState(null, "", path);
			}
			await this.router.goto(path);
		},
		setPlayerName: (name: string) => {
			this.globalState = { ...this.globalState, playerName: name };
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
