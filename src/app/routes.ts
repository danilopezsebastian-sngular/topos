export const ROUTES = {
	home: "",
	game: "game",
} as const;

export type RoutesType = (typeof ROUTES)[keyof typeof ROUTES];
