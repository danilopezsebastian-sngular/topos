import { createContext } from "@lit/context";

import type { AppRouter } from "#src/app/app-router.ts";

export const globalStateContext = createContext<GlobalStateType>(
	Symbol("global-state"),
);

export type GlobalStateType = {
	playerName?: string;
	navigate: AppRouter["navigate"];
	setPlayerName: (name: string) => void;
	logout: () => Promise<void>;
};
