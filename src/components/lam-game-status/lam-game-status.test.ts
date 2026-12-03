import { html } from "lit";

import { describe, expect, it } from "vitest";
import { render } from "vitest-browser-lit";

import { GAME_MODES, type GameModeType } from "#src/game/modes.ts";

import "#src/components/lam-game-status/lam-game-status.ts";

const renderStatus = (mode: GameModeType) =>
	render(
		html`<lam-game-status
			.mode=${mode}
			.score=${40}
			.remainingSeconds=${25}
			.remainingLives=${2}
			.maxLives=${3}
		></lam-game-status>`,
	);

describe("lam-game-status", () => {
	it("shows the remaining time and the score in time mode", async () => {
		const screen = renderStatus(GAME_MODES.time);

		await expect.element(screen.getByText("Time")).toBeVisible();
		await expect.element(screen.getByText("25s")).toBeVisible();
		await expect.element(screen.getByText("Score")).toBeVisible();
		await expect.element(screen.getByText("40")).toBeVisible();
		await expect.element(screen.getByText("Lives")).not.toBeInTheDocument();
	});

	it("shows the remaining lives and the score in lives mode", async () => {
		const screen = renderStatus(GAME_MODES.lives);

		await expect
			.element(screen.getByRole("img", { name: "2 of 3 lives left" }))
			.toBeVisible();
		await expect.element(screen.getByText("40")).toBeVisible();
		await expect.element(screen.getByText("Time")).not.toBeInTheDocument();
	});

	it("shows the points won when the score goes up", async () => {
		const screen = renderStatus(GAME_MODES.time);
		const status = screen.container.querySelector("lam-game-status")!;
		await expect.element(screen.getByText(/^\+\d+$/)).not.toBeInTheDocument();

		status.score = 50;

		await expect.element(screen.getByText("50")).toBeVisible();
		await expect.element(screen.getByText("+10")).toBeInTheDocument();
	});
});
