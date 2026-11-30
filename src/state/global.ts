import type { AppRouter } from "#src/app/app-router.ts";
import { createContext } from "@lit/context";

export const globalStateContext = createContext<GlobalStateType>(
	Symbol("global-state"),
);

export type GlobalStateType = {
	playerName?: string;
	navigate: AppRouter["navigate"];
	setPlayerName: (name: string) => void;
	logout: () => Promise<void>;
};
