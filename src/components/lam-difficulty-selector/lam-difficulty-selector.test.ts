import { html } from "lit";

import { describe, expect, it, vi } from "vitest";
import { render } from "vitest-browser-lit";
import { userEvent } from "vitest/browser";

import { DIFFICULTY } from "#src/game/difficulty.ts";

import "#src/components/lam-difficulty-selector/lam-difficulty-selector.ts";

const renderSelector = (disabled = false) => {
	const screen = render(
		html`<lam-difficulty-selector
			.difficulty=${DIFFICULTY.easy}
			?disabled=${disabled}
		></lam-difficulty-selector>`,
	);
	const onChange = vi.fn();
	screen.container.addEventListener("lam-difficulty-change", onChange);
	return { screen, onChange };
};

describe("lam-difficulty-selector", () => {
	it("checks the current difficulty", async () => {
		const { screen } = renderSelector();

		await expect
			.element(screen.getByRole("radio", { name: "Easy" }))
			.toBeChecked();
		await expect
			.element(screen.getByRole("radio", { name: "Hard" }))
			.not.toBeChecked();
	});

	it("emits the chosen difficulty", async () => {
		const { screen, onChange } = renderSelector();

		await userEvent.click(screen.getByRole("radio", { name: "Hard" }));

		expect(onChange).toHaveBeenCalledOnce();
		expect(onChange.mock.calls[0]?.[0].detail).toEqual({
			difficulty: DIFFICULTY.hard,
		});
	});

	it("disables every option when disabled", async () => {
		const { screen } = renderSelector(true);

		for (const radio of screen.getByRole("radio").elements()) {
			expect(radio).toBeDisabled();
		}
	});
});
