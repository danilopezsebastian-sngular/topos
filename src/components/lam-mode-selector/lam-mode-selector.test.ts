import { html } from "lit";

import { describe, expect, it, vi } from "vitest";
import { render } from "vitest-browser-lit";
import { userEvent } from "vitest/browser";

import {
	GAME_MODES,
	LIVES_MODES,
	TIME_MODES,
	type GameModeType,
} from "#src/game/modes.ts";

import "#src/components/lam-mode-selector/lam-mode-selector.ts";

const renderSelector = ({
	mode = GAME_MODES.time,
	disabled = false,
}: { mode?: GameModeType; disabled?: boolean } = {}) => {
	const screen = render(
		html`<lam-mode-selector
			.currentMode=${mode}
			.timeLimit=${TIME_MODES.time30}
			.maxLives=${LIVES_MODES.lives3}
			?disabled=${disabled}
		></lam-mode-selector>`,
	);
	const events = vi.fn();
	screen.container.addEventListener("lam-mode-change", (event) =>
		events(event.type, event.detail),
	);
	screen.container.addEventListener("lam-time-limit-change", (event) =>
		events(event.type, event.detail),
	);
	screen.container.addEventListener("lam-max-lives-change", (event) =>
		events(event.type, event.detail),
	);
	return { screen, events };
};

describe("lam-mode-selector", () => {
	it("shows the time limits in time mode", async () => {
		const { screen } = renderSelector();

		await expect
			.element(screen.getByRole("radio", { name: "Time" }))
			.toBeChecked();
		await expect
			.element(screen.getByRole("radio", { name: "30s" }))
			.toBeChecked();
		await expect
			.element(screen.getByRole("radio", { name: "3 lives" }))
			.not.toBeInTheDocument();
	});

	it("shows the number of lives in lives mode", async () => {
		const { screen } = renderSelector({ mode: GAME_MODES.lives });

		await expect
			.element(screen.getByRole("radio", { name: "Lives" }))
			.toBeChecked();
		await expect
			.element(screen.getByRole("radio", { name: "3 lives" }))
			.toBeChecked();
		await expect
			.element(screen.getByRole("radio", { name: "30s" }))
			.not.toBeInTheDocument();
	});

	it("emits the chosen mode", async () => {
		const { screen, events } = renderSelector();

		await userEvent.click(screen.getByRole("radio", { name: "Lives" }));

		expect(events).toHaveBeenCalledExactlyOnceWith("lam-mode-change", {
			mode: GAME_MODES.lives,
		});
	});

	it("emits the chosen time limit", async () => {
		const { screen, events } = renderSelector();

		await userEvent.click(screen.getByRole("radio", { name: "60s" }));

		expect(events).toHaveBeenCalledExactlyOnceWith("lam-time-limit-change", {
			timeLimit: TIME_MODES.time60,
		});
	});

	it("emits the chosen number of lives", async () => {
		const { screen, events } = renderSelector({ mode: GAME_MODES.lives });

		await userEvent.click(screen.getByRole("radio", { name: "10 lives" }));

		expect(events).toHaveBeenCalledExactlyOnceWith("lam-max-lives-change", {
			maxLives: LIVES_MODES.lives10,
		});
	});

	it("disables every option when disabled", async () => {
		const { screen } = renderSelector({ disabled: true });

		for (const radio of screen.getByRole("radio").elements()) {
			expect(radio).toBeDisabled();
		}
	});
});
