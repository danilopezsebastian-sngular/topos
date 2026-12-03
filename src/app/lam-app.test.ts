import { html } from "lit";

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { render } from "vitest-browser-lit";
import { userEvent } from "vitest/browser";

import "#src/app/lam-app.ts";

const BASE = import.meta.env.BASE_URL;
const GAME = `${BASE}game`;
const STORAGE_KEY = "playerName";

// Tests run in a real page, so URL and storage leak between tests unless
// they are reset.
const initialUrl = location.href;

const renderAppAt = (path: string) => {
	history.replaceState(null, "", path);
	return render(html`<lam-app></lam-app>`);
};

const homeHeading = (screen: ReturnType<typeof render>) =>
	screen.getByRole("heading", { name: "Lit-a-mole" });
const gameHeading = (screen: ReturnType<typeof render>) =>
	screen.getByRole("heading", { name: "Game" });

describe("lam-app", () => {
	beforeEach(() => {
		localStorage.clear();
	});

	afterEach(() => {
		localStorage.clear();
		history.replaceState(null, "", initialUrl);
	});

	it("shows home at the base path", async () => {
		const screen = renderAppAt(BASE);

		await expect.element(homeHeading(screen)).toBeVisible();
	});

	it("redirects unknown routes to home", async () => {
		const screen = renderAppAt(`${BASE}nope`);

		await expect.element(homeHeading(screen)).toBeVisible();
		expect(location.pathname).toBe(BASE);
	});

	it("keeps the game out of reach without a player", async () => {
		const screen = renderAppAt(GAME);

		await expect.element(homeHeading(screen)).toBeVisible();
		expect(location.pathname).toBe(BASE);
	});

	it("goes to the game after submitting a valid name", async () => {
		const screen = renderAppAt(BASE);

		await userEvent.type(screen.getByPlaceholder("Name"), "Dani");
		await userEvent.click(screen.getByRole("button", { name: "START" }));

		await expect.element(gameHeading(screen)).toBeVisible();
		await expect.element(screen.getByText("Player: Dani")).toBeVisible();
		expect(location.pathname).toBe(GAME);
		expect(localStorage.getItem(STORAGE_KEY)).toBe("Dani");
	});

	it("stays in the game with the browser back button", async () => {
		const screen = renderAppAt(BASE);

		await userEvent.type(screen.getByPlaceholder("Name"), "Dani");
		await userEvent.click(screen.getByRole("button", { name: "START" }));
		await expect.element(gameHeading(screen)).toBeVisible();

		history.back();

		// Home sends a saved player back to the game.
		await expect.poll(() => location.pathname).toBe(GAME);
		await expect.element(gameHeading(screen)).toBeVisible();
	});

	it("skips home when a player is saved", async () => {
		localStorage.setItem(STORAGE_KEY, "Dani");

		const screen = renderAppAt(BASE);

		await expect.element(gameHeading(screen)).toBeVisible();
		await expect.element(screen.getByText("Player: Dani")).toBeVisible();
		expect(location.pathname).toBe(GAME);
	});

	it("restores the saved player after a reload", async () => {
		localStorage.setItem(STORAGE_KEY, "Dani");

		const screen = renderAppAt(GAME);

		await expect.element(gameHeading(screen)).toBeVisible();
		await expect.element(screen.getByText("Player: Dani")).toBeVisible();
	});

	it("forgets the player when switching player", async () => {
		localStorage.setItem(STORAGE_KEY, "Dani");
		const screen = renderAppAt(GAME);

		await userEvent.click(
			screen.getByRole("button", { name: "Switch Player" }),
		);

		await expect.element(homeHeading(screen)).toBeVisible();
		expect(location.pathname).toBe(BASE);
		expect(localStorage.getItem(STORAGE_KEY)).toBeNull();

		// The guard has to block the game again, e.g. with forward/back.
		history.pushState(null, "", GAME);
		dispatchEvent(new PopStateEvent("popstate"));

		await expect.element(homeHeading(screen)).toBeVisible();
		await expect.poll(() => location.pathname).toBe(BASE);
	});
});
