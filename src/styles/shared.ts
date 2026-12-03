import { css } from "lit";

export const buttonStyles = css`
	button {
		font: inherit;
		font-weight: 800;
		letter-spacing: 0.02em;
		padding: var(--lam-space-2) var(--lam-space-6);
		color: var(--lam-color-primary-contrast);
		background-color: var(--lam-color-primary);
		border: var(--lam-border-width) solid var(--lam-color-outline);
		border-radius: var(--lam-radius-md);
		box-shadow: var(--lam-shadow-raised);
		cursor: pointer;
		touch-action: manipulation;
		transition:
			transform 80ms ease-out,
			box-shadow 80ms ease-out,
			filter 120ms ease-out;
	}

	button:hover:not(:disabled) {
		filter: brightness(1.08);
	}

	button:active:not(:disabled) {
		transform: translateY(3px);
		box-shadow: var(--lam-shadow-pressed);
	}

	button:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	button:focus-visible {
		outline: 3px solid var(--lam-color-focus);
		outline-offset: 3px;
		box-shadow:
			0 0 0 3px var(--lam-color-focus-halo),
			var(--lam-shadow-raised);
	}

	button.small {
		padding: var(--lam-space-1) var(--lam-space-3);
		font-size: 0.85rem;
	}

	button.secondary {
		color: var(--lam-color-text);
		background-color: var(--lam-color-surface);
	}

	@media (prefers-reduced-motion: reduce) {
		button {
			transition: none;
		}
	}
`;

export const formStyles = css`
	input[type="text"] {
		font: inherit;
		padding: var(--lam-space-2) var(--lam-space-3);
		color: var(--lam-color-text);
		background-color: #ffffff;
		border: var(--lam-border-width) solid var(--lam-color-outline);
		border-radius: var(--lam-radius-md);
	}

	input[type="text"]:focus-visible {
		outline: 3px solid var(--lam-color-focus);
		outline-offset: 2px;
		box-shadow: 0 0 0 2px var(--lam-color-focus-halo);
	}

	fieldset {
		margin: 0;
		padding: var(--lam-space-2) var(--lam-space-4) var(--lam-space-3);
		border: 2px solid var(--lam-color-outline);
		border-radius: var(--lam-radius-md);
		background-color: var(--lam-color-surface-strong);
	}

	fieldset:disabled {
		opacity: 0.6;
	}

	/* The legend sits on the fieldset border, half outside the box, so it
	   gets its own background to be readable over any backdrop. */
	legend {
		padding: var(--lam-space-1) var(--lam-space-3);
		font-weight: 800;
		background-color: var(--lam-color-surface);
		border: 2px solid var(--lam-color-outline);
		border-radius: var(--lam-radius-sm);
	}

	/* Radio options look like small toggle buttons. The native radio stays
	   in the label, transparent and covering it, so clicks, the keyboard and
	   screen readers work as with any radio group. */
	label:has(input[type="radio"]) {
		position: relative;
		display: inline-flex;
		align-items: center;
		margin-block: var(--lam-space-1);
		margin-inline-end: var(--lam-space-2);
		padding: var(--lam-space-1) var(--lam-space-3);
		font-weight: 700;
		background-color: #ffffff;
		border: 2px solid var(--lam-color-outline);
		border-radius: var(--lam-radius-sm);
		box-shadow: 0 3px 0 var(--lam-color-outline);
		cursor: pointer;
		user-select: none;
		transition:
			transform 80ms ease-out,
			box-shadow 80ms ease-out;
	}

	label:has(input[type="radio"]:checked) {
		color: var(--lam-color-primary-contrast);
		background-color: var(--lam-color-primary);
		transform: translateY(2px);
		box-shadow: 0 1px 0 var(--lam-color-outline);
	}

	label:has(input[type="radio"]:not(:checked)):hover {
		background-color: var(--lam-color-surface);
	}

	label:has(input[type="radio"]:focus-visible) {
		outline: 3px solid var(--lam-color-focus);
		outline-offset: 2px;
		box-shadow:
			0 0 0 2px var(--lam-color-focus-halo),
			0 3px 0 var(--lam-color-outline);
	}

	label:has(input[type="radio"]:checked:focus-visible) {
		box-shadow:
			0 0 0 2px var(--lam-color-focus-halo),
			0 1px 0 var(--lam-color-outline);
	}

	input[type="radio"] {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		margin: 0;
		opacity: 0;
		cursor: inherit;
	}

	fieldset:disabled label {
		cursor: not-allowed;
	}

	@media (prefers-reduced-motion: reduce) {
		label:has(input[type="radio"]) {
			transition: none;
		}
	}
`;
