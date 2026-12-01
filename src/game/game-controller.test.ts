import type { ReactiveControllerHost } from "lit";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DIFFICULTY } from "#src/game/difficulty.ts";
import { GameController } from "#src/game/game-controller.ts";
import { STATUS } from "#src/game/status.ts";

const createHost = () =>
	({
		addController: vi.fn(),
		removeController: vi.fn(),
		requestUpdate: vi.fn(),
		updateComplete: Promise.resolve(true),
	}) satisfies ReactiveControllerHost;

describe("GameController", () => {
	let host: ReturnType<typeof createHost>;
	let game: GameController;

	beforeEach(() => {
		vi.useFakeTimers();
		host = createHost();
		game = new GameController(host);
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it("registers itself with the host", () => {
		expect(host.addController).toHaveBeenCalledWith(game);
	});

	it("starts idle on easy difficulty", () => {
		expect(game.state).toBe(STATUS.idle);
		expect(game.difficulty).toBe(DIFFICULTY.easy);
	});

	it("changes the difficulty and asks the host to update", () => {
		game.changeDifficulty(DIFFICULTY.hard);

		expect(game.difficulty).toBe(DIFFICULTY.hard);
		expect(host.requestUpdate).toHaveBeenCalled();
	});

	it("runs a timer while the game is running", () => {
		game.startGame();

		expect(game.state).toBe(STATUS.running);
		expect(vi.getTimerCount()).toBe(1);
		expect(host.requestUpdate).toHaveBeenCalled();
	});

	it("clears the timer when paused", () => {
		game.startGame();
		game.pauseGame();

		expect(game.state).toBe(STATUS.paused);
		expect(vi.getTimerCount()).toBe(0);
	});

	it("clears the timer and goes back to idle when stopped", () => {
		game.startGame();
		game.stopGame();

		expect(game.state).toBe(STATUS.idle);
		expect(vi.getTimerCount()).toBe(0);
	});

	it("clears the timer when the host disconnects", () => {
		game.startGame();
		game.hostDisconnected();

		expect(vi.getTimerCount()).toBe(0);
	});

	it.todo("does not create a second timer when started twice");
	it.todo("keeps the score when resuming after a pause");
	it.todo("ignores difficulty changes while the game is running");
});
