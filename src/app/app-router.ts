import { html, type ReactiveControllerHost } from "lit";

import { Router } from "@lit-labs/router/router.js";

import "#src/views/lam-home.ts";
import "#src/views/lam-game.ts";

import { ROUTES, type RoutesType } from "#src/app/routes.ts";

export class AppRouter {
	private router: Router;

	constructor(
		host: ReactiveControllerHost & HTMLElement,
		hasPlayer: () => boolean,
	) {
		this.router = new Router(host, [
			{
				path: `${import.meta.env.BASE_URL}${ROUTES.home}`,
				render: () => html`<lam-home></lam-home>`,
				// A saved player goes straight to the game. The installed app
				// always opens at start_url, which is home.
				enter: async () => {
					if (hasPlayer()) {
						await this.navigate(ROUTES.game, { replace: true });
						return false;
					}
					return true;
				},
			},
			{
				path: `${import.meta.env.BASE_URL}${ROUTES.game}`,
				render: () => html`<lam-game></lam-game>`,
				enter: async () => {
					if (!hasPlayer()) {
						await this.navigate(ROUTES.home, {
							replace: true,
						});
						return false;
					}
					return true;
				},
			},
			{
				path: "/*",
				enter: async () => {
					await this.navigate(ROUTES.home, {
						replace: true,
					});
					return false;
				},
			},
		]);
	}

	navigate = async (
		path: RoutesType,
		options?: { replace?: boolean },
	): Promise<void> => {
		const finalPath = `${import.meta.env.BASE_URL}${path}`;
		if (options?.replace) {
			history.replaceState(null, "", finalPath);
		} else {
			history.pushState(null, "", finalPath);
		}
		await this.router.goto(finalPath);
	};

	outlet() {
		return this.router.outlet();
	}
}
