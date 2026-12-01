export const STATUS = {
	idle: "idle",
	running: "running",
	paused: "paused",
	finished: "finished",
} as const;

export type StatusType = (typeof STATUS)[keyof typeof STATUS];
