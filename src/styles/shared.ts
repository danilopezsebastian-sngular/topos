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
	}

	input[type="radio"] {
		accent-color: var(--lam-color-primary);
	}

	fieldset {
		margin: 0;
		padding: var(--lam-space-2) var(--lam-space-3);
		border: 2px solid var(--lam-color-outline);
		border-radius: var(--lam-radius-md);
		background-color: var(--lam-color-surface-strong);
	}

	fieldset:disabled {
		opacity: 0.6;
	}

	legend {
		padding-inline: var(--lam-space-1);
		font-weight: 800;
	}

	label {
		display: inline-flex;
		align-items: center;
		gap: var(--lam-space-1);
		margin-inline-end: var(--lam-space-3);
		cursor: pointer;
	}

	fieldset:disabled label {
		cursor: not-allowed;
	}
`;
