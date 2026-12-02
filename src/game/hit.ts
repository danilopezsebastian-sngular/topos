export const HIT_RESULT = {
	hit: "hit",
	miss: "miss",
} as const;

export type HitResultType = (typeof HIT_RESULT)[keyof typeof HIT_RESULT];

export type HitType = {
	id: number;
	index: number;
	result: HitResultType;
	cooldownMs: number;
};
