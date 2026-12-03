import { html } from "lit";

import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";

import { ROUTES } from "#src/app/routes.ts";
import { renderWithGlobalState } from "#src/test/render-with-global-state.ts";

import "#src/views/lam-home.ts";

describe("lam-home", () => {
	it("renders the player form", async () => {
		const { screen } = renderWithGlobalState(html`<lam-home></lam-home>`);

		await expect
			.element(screen.getByRole("button", { name: "START" }))
			.toBeInTheDocument();
	});

	it("saves the player and goes to the game on submit", async () => {
		const { screen, globalState } = renderWithGlobalState(
			html`<lam-home></lam-home>`,
		);

		await userEvent.type(screen.getByPlaceholder("Name"), "Dani");
		await userEvent.click(screen.getByRole("button", { name: "START" }));

		expect(globalState.setPlayerName).toHaveBeenCalledWith("Dani");
		expect(globalState.navigate).toHaveBeenCalledWith(ROUTES.game);
	});
});
