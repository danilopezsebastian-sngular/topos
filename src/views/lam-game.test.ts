import { html } from "lit";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";

import {
	COUNTDOWN_MS,
	COUNTDOWN_STEPS,
	HIT_VIBRATION_MS,
	TICK_MS,
} from "#src/game/game-controller.ts";
import { TIME_MODES } from "#src/game/modes.ts";
import { renderWithGlobalState } from "#src/test/render-with-global-state.ts";

import "#src/views/lam-game.ts";

const renderGame = () =>
	renderWithGlobalState(html`<lam-game></lam-game>`, { playerName: "Dani" });

const startPlaying = async (
	screen: ReturnType<typeof renderGame>["screen"],
) => {
	await userEvent.click(screen.getByRole("button", { name: "START!" }));
	vi.advanceTimersByTime(COUNTDOWN_MS);
};

const boardOf = (screen: ReturnType<typeof renderGame>["screen"]) =>
	screen.container
		.querySelector("lam-game")
		?.shadowRoot?.querySelector("lam-game-board");

/** The focused element, looking inside shadow roots. */
const focusedElement = () => {
	let element = document.activeElement;
	while (element?.shadowRoot?.activeElement) {
		element = element.shadowRoot.activeElement;
	}
	return element;
};

describe("lam-game", () => {
	it("shows the player name", async () => {
		const { screen } = renderGame();

		await expect.element(screen.getByText("Player: Dani")).toBeVisible();
	});

	it("logs the player out when switching player", async () => {
		const { screen, globalState } = renderGame();

		await userEvent.click(
			screen.getByRole("button", { name: "Switch Player" }),
		);

		expect(globalState.logout).toHaveBeenCalledOnce();
	});

	describe("playing", () => {
		beforeEach(() => {
			vi.useFakeTimers({ toFake: ["setInterval", "clearInterval"] });
		});

		afterEach(() => {
			vi.restoreAllMocks();
			vi.useRealTimers();
		});

		it("counts down before the game starts", async () => {
			const { screen } = renderGame();

			await userEvent.click(screen.getByRole("button", { name: "START!" }));

			await expect
				.element(screen.getByRole("status"))
				.toHaveTextContent(String(COUNTDOWN_STEPS));
			await expect
				.element(screen.getByRole("button", { name: "PAUSE" }))
				.not.toBeInTheDocument();

			vi.advanceTimersByTime(COUNTDOWN_MS);

			await expect
				.element(screen.getByRole("button", { name: "PAUSE" }))
				.toBeVisible();
		});

		it("shows a paused overlay while the game is paused", async () => {
			const { screen } = renderGame();
			await startPlaying(screen);

			await userEvent.click(screen.getByRole("button", { name: "PAUSE" }));

			await expect
				.element(screen.getByRole("status"))
				.toHaveTextContent("PAUSED");

			await userEvent.click(screen.getByRole("button", { name: "RESUME" }));

			await expect.element(screen.getByText("PAUSED")).not.toBeInTheDocument();
		});

		it("hides the settings while playing", async () => {
			const { screen } = renderGame();
			await expect
				.element(screen.getByRole("radio", { name: "Hard" }))
				.toBeVisible();

			await startPlaying(screen);

			await expect
				.element(screen.getByRole("radio", { name: "Hard" }))
				.not.toBeInTheDocument();
			await expect
				.element(screen.getByRole("radio", { name: "Lives" }))
				.not.toBeInTheDocument();
		});

		it("adds points and vibrates when a mole is hit", async () => {
			const vibrate = vi
				.spyOn(Navigator.prototype, "vibrate")
				.mockReturnValue(true);
			const { screen } = renderGame();
			await startPlaying(screen);
			vi.advanceTimersByTime(TICK_MS);

			await userEvent.click(screen.getByRole("button", { name: "Mole" }));

			await expect
				.element(screen.getByText("10", { exact: true }))
				.toBeVisible();
			expect(vibrate).toHaveBeenCalledExactlyOnceWith(HIT_VIBRATION_MS);
		});

		it("shows the final score when the time is over", async () => {
			const { screen } = renderGame();
			await startPlaying(screen);

			vi.advanceTimersByTime(TIME_MODES.time30 * 1000);

			await expect.element(screen.getByText("GAME OVER")).toBeVisible();
			await expect.element(screen.getByText("Final score: 0")).toBeVisible();
			await expect
				.element(screen.getByRole("button", { name: "PLAY AGAIN" }))
				.toBeVisible();
		});

		it("starts, pauses and resumes the game with the space key", async () => {
			const { screen } = renderGame();

			await userEvent.keyboard(" ");
			await expect
				.element(screen.getByText(String(COUNTDOWN_STEPS), { exact: true }))
				.toBeVisible();

			vi.advanceTimersByTime(COUNTDOWN_MS);
			await userEvent.keyboard(" ");
			await expect
				.element(screen.getByRole("button", { name: "RESUME" }))
				.toBeVisible();

			await userEvent.keyboard(" ");
			await expect
				.element(screen.getByRole("button", { name: "PAUSE" }))
				.toBeVisible();
		});

		it("pauses with the space key while a board cell has the focus", async () => {
			const { screen } = renderGame();
			await startPlaying(screen);
			vi.advanceTimersByTime(TICK_MS);
			const mole = screen.getByRole("button", { name: "Mole" });
			await expect.element(mole).toBeVisible();
			mole.element().focus();

			await userEvent.keyboard(" ");

			await expect
				.element(screen.getByRole("button", { name: "RESUME" }))
				.toBeVisible();
			await expect
				.element(screen.getByText("0", { exact: true }))
				.toBeVisible();
		});

		it("keeps the board out of reach until the game runs", async () => {
			const { screen } = renderGame();
			await expect.poll(() => boardOf(screen)?.inert).toBe(true);

			await startPlaying(screen);

			await expect.poll(() => boardOf(screen)?.inert).toBe(false);
		});

		it("focuses the board when the game is started from the keyboard", async () => {
			renderGame();

			await userEvent.keyboard(" ");
			vi.advanceTimersByTime(COUNTDOWN_MS);

			await expect
				.poll(() => focusedElement()?.classList.contains("cell"))
				.toBe(true);
		});

		it("leaves the focus alone when the game is started with the pointer", async () => {
			const { screen } = renderGame();

			await startPlaying(screen);
			await boardOf(screen)?.updateComplete;

			expect(focusedElement()?.classList.contains("cell")).toBe(false);
		});

		it("stops the game with the escape key", async () => {
			const { screen } = renderGame();
			await startPlaying(screen);

			await userEvent.keyboard("{Escape}");

			await expect
				.element(screen.getByRole("button", { name: "START!" }))
				.toBeVisible();
		});

		it("announces the shortcuts on the control buttons", async () => {
			const { screen } = renderGame();
			await startPlaying(screen);

			await expect
				.element(screen.getByRole("button", { name: "PAUSE" }))
				.toHaveAttribute("aria-keyshortcuts", "Space");
			await expect
				.element(screen.getByRole("button", { name: "QUIT" }))
				.toHaveAttribute("aria-keyshortcuts", "Escape");
		});

		it("stops the game timer when the view is removed", async () => {
			const { screen } = renderGame();
			await startPlaying(screen);
			expect(vi.getTimerCount()).toBe(1);

			screen.unmount();

			expect(vi.getTimerCount()).toBe(0);
		});
	});
});
