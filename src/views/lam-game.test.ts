import { html } from "lit";

import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";

import { renderWithGlobalState } from "#src/test/render-with-global-state.ts";

import "#src/views/lam-game.ts";

describe("lam-game", () => {
	it("shows the player name", async () => {
		const { screen } = renderWithGlobalState(html`<lam-game></lam-game>`, {
			playerName: "Dani",
		});

		await expect.element(screen.getByText("Player: Dani")).toBeVisible();
	});

	it("logs the player out when switching player", async () => {
		const { screen, globalState } = renderWithGlobalState(
			html`<lam-game></lam-game>`,
			{ playerName: "Dani" },
		);

		await userEvent.click(
			screen.getByRole("button", { name: "Switch Player" }),
		);

		expect(globalState.logout).toHaveBeenCalledOnce();
	});
});
