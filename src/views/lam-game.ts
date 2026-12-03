import { css, html, LitElement, nothing } from "lit";
import { customElement, query } from "lit/decorators.js";
import { choose } from "lit/directives/choose.js";
import { classMap } from "lit/directives/class-map.js";
import { keyed } from "lit/directives/keyed.js";
import { consume } from "@lit/context";

import type { LamDifficultyChangeEventType } from "#src/components/lam-difficulty-selector/lam-difficulty-selector.ts";
import type { LamGameBoardHitEventType } from "#src/components/lam-game-board/lam-game-board.ts";
import type {
	LamMaxLivesChangeEventType,
	LamModeChangeEventType,
	LamTimeLimitChangeEventType,
} from "#src/components/lam-mode-selector/lam-mode-selector.ts";
import {
	COUNTDOWN_STEP_MS,
	GameController,
} from "#src/game/game-controller.ts";
import { STATUS } from "#src/game/status.ts";
import { globalStateContext, type GlobalStateType } from "#src/state/global.ts";
import { buttonStyles } from "#src/styles/shared.ts";

import "#src/components/lam-difficulty-selector/lam-difficulty-selector.ts";
import "#src/components/lam-game-board/lam-game-board.ts";
import "#src/components/lam-game-status/lam-game-status.ts";
import "#src/components/lam-mode-selector/lam-mode-selector.ts";

const FORM_CONTROLS = new Set(["BUTTON", "INPUT", "SELECT", "TEXTAREA"]);

const isRadio = (target: Element) =>
	target instanceof HTMLInputElement && target.type === "radio";

const isFormControl = (target: EventTarget | undefined) =>
	target instanceof Element &&
	FORM_CONTROLS.has(target.tagName) &&
	!isRadio(target);

const isInBoard = (event: Event) =>
	event
		.composedPath()
		.some(
			(node) => node instanceof Element && node.localName === "lam-game-board",
		);

/** Space keeps its own meaning on buttons and fields, except on the board
 * cells, which are hit with Enter. */
const spaceIsTaken = (event: KeyboardEvent) =>
	isFormControl(event.composedPath()[0]) && !isInBoard(event);

const spaceHint = html`<kbd aria-hidden="true">Space</kbd>`;
const escapeHint = html`<kbd aria-hidden="true">Esc</kbd>`;

@customElement("lam-game")
export class LamGame extends LitElement {
	static styles = [
		buttonStyles,
		css`
			:host {
				display: block;
				height: 100dvh;
			}

			.screen {
				box-sizing: border-box;
				height: 100%;
				max-width: 32rem;
				margin-inline: auto;
				display: flex;
				flex-direction: column;
				gap: var(--lam-space-3);
				padding-block: max(var(--lam-space-3), env(safe-area-inset-top))
					max(var(--lam-space-3), env(safe-area-inset-bottom));
				padding-inline: max(var(--lam-space-3), env(safe-area-inset-left))
					max(var(--lam-space-3), env(safe-area-inset-right));
			}

			.visually-hidden {
				position: absolute;
				width: 1px;
				height: 1px;
				overflow: hidden;
				clip-path: inset(50%);
				white-space: nowrap;
			}

			.top-bar {
				position: relative;
				z-index: 2;
				display: flex;
				align-items: center;
				justify-content: space-between;
				gap: var(--lam-space-2);
			}

			.player {
				margin: 0;
				padding: var(--lam-space-1) var(--lam-space-3);
				background-color: var(--lam-color-surface);
				border: 2px solid var(--lam-color-outline);
				border-radius: var(--lam-radius-md);
				font-weight: 800;
				overflow: hidden;
				text-overflow: ellipsis;
				white-space: nowrap;
			}

			.settings {
				display: grid;
				gap: var(--lam-space-2);
				text-align: start;
			}

			.board-area {
				flex: 1;
				min-height: 0;
				container-type: size;
				display: grid;
				place-items: center;
			}

			/* The status sits right on top of the board, with the same width,
			   and both are as big as the area lets them be. */
			.stage {
				--hud-height: 3.75rem;
				position: relative;
				display: grid;
				grid-template-rows: var(--hud-height) auto;
				width: min(100cqw, 100cqh - var(--hud-height));
			}

			lam-game-board {
				width: 100%;
				transition: filter 300ms ease-out;
			}

			/* With the menu open the board area goes above the overlay, so the
			   menu can be used, and the board is darkened with a filter
			   instead. A second translucent layer over the board would darken
			   the grass behind its soft edges twice. */
			.board-area.menu-open {
				position: relative;
				z-index: 2;
			}

			.board-area.menu-open lam-game-board {
				filter: brightness(0.5);
			}

			/* The menu covers the status too: it needs the room on small
			   screens, and it shows the final score itself. */
			.board-area.menu-open lam-game-status {
				visibility: hidden;
			}

			.controls {
				position: relative;
				z-index: 2;
				display: flex;
				flex-wrap: wrap;
				align-items: center;
				justify-content: center;
				gap: var(--lam-space-2);
				min-height: 3rem;
			}

			/* Dims the whole screen while paused, counting down or showing the
			   menu. The top bar and the controls sit above it, so their buttons
			   can still be used. */
			.overlay {
				position: fixed;
				inset: 0;
				z-index: 1;
				background-color: rgb(46 26 14 / 0.55);
				display: grid;
				place-items: center;
				animation: fade-in 150ms ease-out;
			}

			.overlay p,
			.menu .title {
				margin: 0;
				font-weight: 900;
				line-height: 1;
				color: var(--lam-color-accent);
				-webkit-text-stroke: 3px var(--lam-color-outline);
				paint-order: stroke fill;
				text-shadow: 0 6px 0 var(--lam-color-outline);
			}

			/* The menu shown over the board before and after a game: the settings,
			   and the final score once a game is over. Drawing it over the status
			   and the board keeps the board in the same place whether it is
			   shown or not.
			   The z-index puts it above the hole lips and hit effects of the
			   board (1 and 2). */
			.menu {
				position: absolute;
				inset: 0;
				z-index: 3;
				box-sizing: border-box;
				padding: var(--lam-space-2);
				overflow-y: auto;
				display: grid;
				align-content: safe center;
				gap: var(--lam-space-2);
				text-align: center;
				animation: fade-in 300ms ease-out;
			}

			.game-over {
				display: grid;
				gap: var(--lam-space-2);
			}

			.menu .title {
				font-size: clamp(2.25rem, 11vw, 3.5rem);
				animation: drop-in 500ms cubic-bezier(0.3, 1.6, 0.5, 1);
			}

			.final-score {
				justify-self: center;
				margin: 0;
				padding: var(--lam-space-2) var(--lam-space-4);
				font-size: 1.25rem;
				color: var(--lam-color-text);
				background-color: var(--lam-color-surface);
				border: var(--lam-border-width) solid var(--lam-color-outline);
				border-radius: var(--lam-radius-md);
				box-shadow: var(--lam-shadow-raised);
			}

			@keyframes drop-in {
				from {
					opacity: 0;
					transform: translateY(-40%) scale(0.8);
				}
			}

			.paused {
				font-size: clamp(3rem, 15vw, 5rem);
				letter-spacing: 0.05em;
			}

			.countdown {
				font-size: clamp(8rem, 40vw, 12rem);
				animation: beat ${COUNTDOWN_STEP_MS}ms ease-out;
			}

			@keyframes fade-in {
				from {
					opacity: 0;
				}
			}

			@keyframes beat {
				from {
					opacity: 0;
					transform: scale(1.6);
				}
				20% {
					opacity: 1;
					transform: scale(1);
				}
			}

			@media (prefers-reduced-motion: reduce) {
				.overlay,
				.countdown,
				.menu,
				.menu .title {
					animation: none;
				}
			}

			kbd {
				display: none;
				margin-inline-start: var(--lam-space-2);
				padding: 0 var(--lam-space-1);
				font: inherit;
				font-size: 0.7em;
				border: 1px solid currentColor;
				border-radius: var(--lam-radius-sm);
				opacity: 0.8;
			}

			@media (hover: hover) and (pointer: fine) {
				kbd {
					display: inline-block;
				}
			}
		`,
	];

	@consume({ context: globalStateContext, subscribe: true })
	globalState?: GlobalStateType;

	private async handleSwitchPlayer() {
		await this.globalState?.logout();
	}

	private game = new GameController(this);

	connectedCallback() {
		super.connectedCallback();
		window.addEventListener("keydown", this.handleKeyDown);
	}

	disconnectedCallback() {
		super.disconnectedCallback();
		window.removeEventListener("keydown", this.handleKeyDown);
	}

	private handleKeyDown = (event: KeyboardEvent) => {
		if (event.repeat) {
			return;
		}
		if (event.key === "Escape") {
			this.handleStopShortcut();
		} else if (event.key === " " && !spaceIsTaken(event)) {
			event.preventDefault();
			this.handleSpaceShortcut();
		}
	};

	private handleSpaceShortcut() {
		switch (this.game.state) {
			case STATUS.idle:
			case STATUS.finished:
				this.startGame({ fromKeyboard: true });
				break;
			case STATUS.running:
				this.game.pauseGame();
				break;
			case STATUS.paused:
				this.game.resumeGame();
				break;
			case STATUS.countdown:
				break;
		}
	}

	private handleStopShortcut() {
		if (this.isPlaying) {
			this.game.stopGame();
		}
	}

	/** The board can only be used while a game runs or is paused. Before and
	 * after a game, and during the countdown, it is inert: out of the tab
	 * order and hidden from screen readers. */
	private get isBoardActive() {
		return (
			this.game.state === STATUS.running || this.game.state === STATUS.paused
		);
	}

	@query("lam-game-board")
	private board?: HTMLElement;

	/** Set when a game is started from the keyboard, so the board gets the
	 * focus as soon as the countdown is over. */
	private focusBoardOnStart = false;

	private startGame({ fromKeyboard }: { fromKeyboard: boolean }) {
		this.focusBoardOnStart = fromKeyboard;
		this.game.startGame();
	}

	updated() {
		if (!this.focusBoardOnStart) {
			return;
		}
		if (this.game.state === STATUS.running) {
			this.board?.focus();
		}
		if (this.game.state !== STATUS.countdown) {
			this.focusBoardOnStart = false;
		}
	}

	private get isPlaying() {
		return (
			this.game.state === STATUS.countdown ||
			this.game.state === STATUS.running ||
			this.game.state === STATUS.paused
		);
	}

	renderMenu() {
		return html`<div class="menu">
			${
				this.game.state === STATUS.finished
					? html`<div class="game-over" role="status">
							<p class="title">GAME OVER</p>
							<p class="final-score">Final score: ${this.game.score}</p>
						</div>`
					: nothing
			}
			<div class="settings">
				<lam-mode-selector
					.currentMode=${this.game.gameMode}
					.timeLimit=${this.game.timeLimit}
					.maxLives=${this.game.maxLives}
					@lam-mode-change=${(e: LamModeChangeEventType) => this.game.changeGameMode(e.detail.mode)}
					@lam-time-limit-change=${(e: LamTimeLimitChangeEventType) => this.game.changeTimeLimit(e.detail.timeLimit)}
					@lam-max-lives-change=${(e: LamMaxLivesChangeEventType) => this.game.changeMaxLives(e.detail.maxLives)}
				></lam-mode-selector>
				<lam-difficulty-selector
					.difficulty=${this.game.difficulty}
					@lam-difficulty-change=${(e: LamDifficultyChangeEventType) => this.game.changeDifficulty(e.detail.difficulty)}
				></lam-difficulty-selector>
			</div>
		</div>`;
	}

	renderOverlay() {
		if (this.game.state === STATUS.paused) {
			return html`<div class="overlay" role="status">
				<p class="paused">PAUSED</p>
			</div>`;
		}
		if (this.game.state === STATUS.countdown) {
			// keyed() creates a new <p> every second, so the beat animation
			// plays again for each number.
			return html`<div class="overlay" role="status">
				${keyed(
					this.game.countdownStep,
					html`<p class="countdown">${this.game.countdownStep}</p>`,
				)}
			</div>`;
		}
		return this.isPlaying ? nothing : html`<div class="overlay"></div>`;
	}

	renderControls() {
		const stopButton = html`<button
			class="secondary"
			aria-keyshortcuts="Escape"
			@click=${() => this.game.stopGame()}
		>
			QUIT${escapeHint}
		</button>`;

		return html`${choose(this.game.state, [
			[
				STATUS.idle,
				() =>
					html`<button
						aria-keyshortcuts="Space"
						@click=${(e: MouseEvent) =>
							this.startGame({ fromKeyboard: e.detail === 0 })}
					>
						START!${spaceHint}
					</button>`,
			],
			[STATUS.countdown, () => stopButton],
			[
				STATUS.running,
				() =>
					html`<button
							class="secondary"
							aria-keyshortcuts="Space"
							@click=${() => this.game.pauseGame()}
						>
							PAUSE${spaceHint}
						</button>
						${stopButton}`,
			],
			[
				STATUS.paused,
				() =>
					html`<button
							aria-keyshortcuts="Space"
							@click=${() => this.game.resumeGame()}
						>
							RESUME${spaceHint}
						</button>
						${stopButton}`,
			],
			[
				STATUS.finished,
				() =>
					html`<button
						aria-keyshortcuts="Space"
						@click=${(e: MouseEvent) =>
							this.startGame({ fromKeyboard: e.detail === 0 })}
					>
						PLAY AGAIN${spaceHint}
					</button>`,
			],
		])}`;
	}

	render() {
		return html`<div class="screen">
			<h1 class="visually-hidden">Game</h1>
			<div class="top-bar">
				<p class="player">Player: ${this.globalState?.playerName}</p>
				<button class="secondary small" @click=${this.handleSwitchPlayer}>
					Switch Player
				</button>
			</div>
			<div
				class=${classMap({ "board-area": true, "menu-open": !this.isPlaying })}
			>
				<div class="stage">
					<lam-game-status
						.mode=${this.game.gameMode}
						.score=${this.game.score}
						.remainingSeconds=${this.game.remainingSeconds}
						.remainingLives=${this.game.remainingLives}
						.maxLives=${this.game.maxLives}
					></lam-game-status>
					<lam-game-board
						size=${this.game.boardSize}
						.moles=${this.game.moles}
						.lastHit=${this.game.lastHit}
						?paused=${this.game.state === STATUS.paused}
						?inert=${!this.isBoardActive}
						@lam-game-board-hit=${(e: LamGameBoardHitEventType) => this.game.hit(e.detail.index)}
					></lam-game-board>
					${this.isPlaying ? nothing : this.renderMenu()}
				</div>
			</div>
			${this.renderOverlay()}
			<div class="controls">${this.renderControls()}</div>
		</div>`;
	}
}

declare global {
	interface HTMLElementTagNameMap {
		"lam-game": LamGame;
	}
}
