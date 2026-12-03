export const GAME_MODES = {
	time: "time",
	lives: "lives",
} as const;

export type GameModeType = (typeof GAME_MODES)[keyof typeof GAME_MODES];

export const GAME_MODE_LABELS: Record<GameModeType, string> = {
	time: "Time",
	lives: "Lives",
};

export const TIME_MODES = {
	time30: 30,
	time60: 60,
	time90: 90,
} as const;

export type TimeModeType = (typeof TIME_MODES)[keyof typeof TIME_MODES];

export const LIVES_MODES = {
	lives3: 3,
	lives5: 5,
	lives10: 10,
} as const;

export type LivesModeType = (typeof LIVES_MODES)[keyof typeof LIVES_MODES];
