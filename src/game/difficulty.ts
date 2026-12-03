export const DIFFICULTY = {
	debug: {
		label: "Debug",
		intervalMs: 5000,
		points: 10,
	},
	easy: {
		label: "Easy",
		intervalMs: 1000,
		points: 10,
	},
	medium: {
		label: "Medium",
		intervalMs: 750,
		points: 20,
	},
	hard: {
		label: "Hard",
		intervalMs: 500,
		points: 30,
	},
} as const;

export type DifficultyType = (typeof DIFFICULTY)[keyof typeof DIFFICULTY];
