import { html } from "lit";

import { describe, expect, it, vi } from "vitest";
import { render } from "vitest-browser-lit";
import { userEvent } from "vitest/browser";

import type { LamGameBoardHitEventType } from "#src/components/lam-game-board/lam-game-board.ts";
import { HIT_RESULT, type HitType } from "#src/game/hit.ts";

import "#src/components/lam-game-board/lam-game-board.ts";

const renderBoard = ({
	size = 3,
	moles = new Map<number, number>(),
	lastHit = null,
	paused = false,
}: {
	size?: number;
	moles?: Map<number, number>;
	lastHit?: HitType | null;
	paused?: boolean;
} = {}) => {
	const screen = render(
		html`<lam-game-board
			size=${size}
			.moles=${moles}
			.lastHit=${lastHit}
			?paused=${paused}
		></lam-game-board>`,
	);
	const onHit = vi.fn<(event: LamGameBoardHitEventType) => void>();
	screen.container.addEventListener("lam-game-board-hit", onHit);
	const board = screen.container.querySelector("lam-game-board")!;
	const hitIndexes = () =>
		onHit.mock.calls.map(([event]) => event.detail.index);
	return { screen, board, onHit, hitIndexes };
};

const pointerDown = (element: Element, button = 0) =>
	element.dispatchEvent(
		new PointerEvent("pointerdown", {
			button,
			bubbles: true,
			composed: true,
			cancelable: true,
		}),
	);

describe("lam-game-board", () => {
	it("renders size × size cells", async () => {
		const { screen } = renderBoard({ size: 5 });

		await expect
			.poll(() => screen.getByRole("button").elements().length)
			.toBe(25);
	});

	it("labels the cells that have a mole", async () => {
		const { screen } = renderBoard({ moles: new Map([[4, 99]]) });

		await expect
			.poll(() => screen.getByRole("button", { name: "Mole" }).elements())
			.toHaveLength(1);
		expect(
			screen.getByRole("button", { name: "Empty hole" }).elements(),
		).toHaveLength(8);
	});

	it("emits the cell index on pointerdown with the primary button", async () => {
		const { screen, board, hitIndexes } = renderBoard({
			moles: new Map([[4, 99]]),
		});
		await board.updateComplete;

		pointerDown(screen.getByRole("button", { name: "Mole" }).element());

		expect(hitIndexes()).toEqual([4]);
	});

	it("ignores other mouse buttons", async () => {
		const { screen, board, onHit } = renderBoard({
			moles: new Map([[4, 99]]),
		});
		await board.updateComplete;

		pointerDown(screen.getByRole("button", { name: "Mole" }).element(), 2);

		expect(onHit).not.toHaveBeenCalled();
	});

	it("emits once for a real click", async () => {
		const { screen, hitIndexes } = renderBoard({ moles: new Map([[4, 99]]) });

		await userEvent.click(screen.getByRole("button", { name: "Mole" }));

		expect(hitIndexes()).toEqual([4]);
	});

	it("emits the cell index from the keyboard", async () => {
		const { screen, board, hitIndexes } = renderBoard({
			moles: new Map([[4, 99]]),
		});
		await board.updateComplete;

		screen.getByRole("button", { name: "Mole" }).element().focus();
		await userEvent.keyboard("{Enter}");

		expect(hitIndexes()).toEqual([4]);
	});

	it("does not hit a cell with the space key", async () => {
		const { screen, board, hitIndexes } = renderBoard({
			moles: new Map([[4, 99]]),
		});
		await board.updateComplete;

		screen.getByRole("button", { name: "Mole" }).element().focus();
		await userEvent.keyboard(" ");

		expect(hitIndexes()).toEqual([]);
	});

	it("is a single tab stop", async () => {
		const { board } = renderBoard();
		await board.updateComplete;

		const tabStops = [...board.shadowRoot!.querySelectorAll(".cell")].filter(
			(cell) => cell.getAttribute("tabindex") === "0",
		);

		expect(tabStops).toHaveLength(1);
	});

	it("moves between cells with the arrow keys", async () => {
		const { board } = renderBoard();
		await board.updateComplete;
		const cells = [...board.shadowRoot!.querySelectorAll<HTMLElement>(".cell")];
		const focusedIndex = () =>
			cells.findIndex((cell) => cell === board.shadowRoot!.activeElement);
		cells[0].focus();

		await userEvent.keyboard("{ArrowRight}{ArrowRight}");
		expect(focusedIndex()).toBe(2);

		await userEvent.keyboard("{ArrowRight}");
		expect(focusedIndex()).toBe(2);

		await userEvent.keyboard("{ArrowDown}{ArrowLeft}");
		expect(focusedIndex()).toBe(4);

		await userEvent.keyboard("{ArrowUp}{ArrowUp}");
		expect(focusedIndex()).toBe(1);
		await expect.poll(() => cells[1].getAttribute("tabindex")).toBe("0");
	});

	it("drops the keyboard focus when a cell is hit with the pointer", async () => {
		const { board } = renderBoard();
		await board.updateComplete;
		const cells = [...board.shadowRoot!.querySelectorAll(".cell")];
		board.focus();

		pointerDown(cells[4]);

		expect(board.shadowRoot!.activeElement).toBeNull();
		await expect.poll(() => cells[4].getAttribute("tabindex")).toBe("0");
	});

	it("draws the hammer and the POW effect on a hit", async () => {
		const { board } = renderBoard({
			lastHit: { id: 1, index: 4, result: HIT_RESULT.hit, cooldownMs: 500 },
		});
		await board.updateComplete;

		const cell = board.shadowRoot!.querySelectorAll(".cell")[4];
		expect(cell.querySelector(".hammer")).not.toBeNull();
		expect(cell.querySelector(".pow")).not.toBeNull();
		expect(cell.querySelector(".dazed")).not.toBeNull();
	});

	it("draws the hammer and the MISS effect on a miss", async () => {
		const { board } = renderBoard({
			lastHit: { id: 1, index: 2, result: HIT_RESULT.miss, cooldownMs: 1000 },
		});
		await board.updateComplete;

		const cell = board.shadowRoot!.querySelectorAll(".cell")[2];
		expect(cell.querySelector(".hammer")).not.toBeNull();
		expect(cell.querySelector(".miss")).not.toBeNull();
		expect(cell.querySelector(".dazed")).toBeNull();
	});

	it("reflects the paused state so the animations can stop", async () => {
		const { board } = renderBoard({ paused: true });
		await board.updateComplete;

		expect(board.hasAttribute("paused")).toBe(true);
	});
});
