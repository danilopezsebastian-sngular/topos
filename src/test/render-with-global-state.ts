import { ContextProvider } from "@lit/context";

import { vi } from "vitest";
import { render } from "vitest-browser-lit";

import { globalStateContext, type GlobalStateType } from "#src/state/global.ts";

/**
 * Renders a template inside a fake global state provider, so views can be
 * tested without `lam-app` and its router. Actions are mocks, and the
 * provider is returned so a test can push a new state with `setValue`.
 */
export function renderWithGlobalState(
	template: unknown,
	state: Partial<GlobalStateType> = {},
) {
	const globalState: GlobalStateType = {
		navigate: vi.fn<GlobalStateType["navigate"]>(),
		setPlayerName: vi.fn<GlobalStateType["setPlayerName"]>(),
		logout: vi.fn<GlobalStateType["logout"]>(),
		...state,
	};

	// The provider has to be listening before the view connects and asks for
	// the context, so it goes on the container before anything is rendered.
	const container = document.createElement("div");
	const provider = new ContextProvider(container, {
		context: globalStateContext,
		initialValue: globalState,
	});
	document.body.append(container);

	return { screen: render(template, { container }), globalState, provider };
}
