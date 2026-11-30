import { consume } from "@lit/context";
import { LitElement, css, html } from "lit";
import { customElement } from "lit/decorators.js";
import { globalStateContext, type GlobalStateType } from "#src/state/global.ts";
import "#src/components/lam-player-form.ts";

@customElement("lam-home")
export class LamHome extends LitElement {
	static styles = css`
		:host {
			display: block;
		}
	`;

	@consume({ context: globalStateContext, subscribe: true })
	globalState?: GlobalStateType;

	render() {
		return html`<h1>Home</h1>
			<lam-player-form></lam-player-form>`;
	}
}

declare global {
	interface HTMLElementTagNameMap {
		"lam-home": LamHome;
	}
}
