import { createContext } from "@lit/context";

export const globalStateContext = createContext<GlobalStateType>(
	Symbol("global-state"),
);

export type GlobalStateType = {
	playerName: string;
	navigate: (path: string, options?: { replace: boolean }) => Promise<void>;
	setPlayerName: (name: string) => void;
};
