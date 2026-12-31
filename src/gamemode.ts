type GameModeMetadata = {
	readonly id: string;
	readonly title: string;
	readonly icon: string;
};

export const GameMode = {
	Default: {
		id: "default",
		title: "Default",
		icon: "video-display-symbolic",
	},
	Hdr: {
		id: "hdr",
		title: "HDR + Local Dimming",
		icon: "display-brightness-symbolic",
	},
	FakeHdr: {
		id: "fake_hdr",
		title: "Fake HDR + Local Dimming",
		icon: "weather-clear-symbolic",
	},
} as const satisfies Record<string, GameModeMetadata>;

export type GameMode = (typeof GameMode)[keyof typeof GameMode];

export function gameModeById(id: string): GameMode {
	const gameMode = Object.values(GameMode).find((mode) => {
		return mode.id === id;
	});

	if (!gameMode) {
		log("Unrecognized GameMode id found!");
		return GameMode.Default;
	}

	return gameMode;
}
