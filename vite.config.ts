import { playwright } from "@vitest/browser-playwright";
import { VitePWA } from "vite-plugin-pwa";
import { defineConfig } from "vitest/config";

const THEME_COLOR = "#5a9e3f";

export default defineConfig({
	// GitHub Pages serves the app from /<repo>/, so assets must resolve there.
	base: "/topos/",
	plugins: [
		VitePWA({
			// A new version activates on its own and is used the next time the
			// app opens. The page never reloads by itself, so a game in progress
			// is never lost.
			registerType: "autoUpdate",
			manifest: {
				id: "/topos/",
				name: "Lit-a-mole",
				short_name: "Lit-a-mole",
				description: "Lit-a-mole, a Whack-a-mole PWA game made with Lit",
				lang: "en",
				start_url: "/topos/",
				scope: "/topos/",
				display: "standalone",
				orientation: "portrait",
				theme_color: THEME_COLOR,
				background_color: THEME_COLOR,
				icons: [
					{ src: "pwa-192x192.png", sizes: "192x192", type: "image/png" },
					{ src: "pwa-512x512.png", sizes: "512x512", type: "image/png" },
					{
						src: "maskable-icon-512x512.png",
						sizes: "512x512",
						type: "image/png",
						purpose: "maskable",
					},
				],
			},
			// The manifest icons are already precached by globPatterns.
			includeManifestIcons: false,
			workbox: {
				// Everything the build emits is static and hashed, so the whole
				// app is precached on the first visit.
				globPatterns: ["**/*.{js,css,html,svg,png,avif}"],
				// Any navigation offline (/topos/game, for example) gets the app
				// shell, and the router takes it from there.
				navigateFallback: "index.html",
				cleanupOutdatedCaches: true,
			},
		}),
	],
	test: {
		browser: {
			enabled: true,
			provider: playwright(),
			headless: true,
			instances: [{ browser: "chromium" }],
		},
	},
});
