type GameModeMetadata = {
	readonly title: string;
	readonly icon: string;
};

export const GameMode = {
	Default: {
		title: "Default",
		icon: "video-display-symbolic",
	},
	Hdr: {
		title: "HDR + Local Dimming",
		icon: "display-brightness-symbolic",
	},
	FakeHdr: {
		title: "Fake HDR + Local Dimming",
		icon: "weather-clear-symbolic",
	},
} as const satisfies Record<string, GameModeMetadata>;

export type GameMode = (typeof GameMode)[keyof typeof GameMode];
