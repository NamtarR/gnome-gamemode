import type Gio from "gi://Gio";
import { type GameMode, gameModeById } from "./gamemode.js";

const KEYS = {
	CurrentGameMode: "gamemode-current",
	PreviousGameMode: "gamemode-previous",
};

export class GameModeSettings {
	private settings: Gio.Settings;
	private handle: number;

	constructor(settings: Gio.Settings, onChanged: (gameMode: GameMode) => void) {
		this.settings = settings;
		this.handle = this.settings.connect(
			`changed::${KEYS.CurrentGameMode}`,
			(settings, key) => {
				const gameMode = gameModeById(settings.get_string(key));
				onChanged(gameMode);
			},
		);
	}

	getPreviousGameMode(): GameMode {
		return gameModeById(this.settings.get_string(KEYS.PreviousGameMode));
	}

	getCurrentGameMode(): GameMode {
		return gameModeById(this.settings.get_string(KEYS.CurrentGameMode));
	}

	setCurrentGameMode(gameMode: GameMode): void {
		const currentGameMode = this.getCurrentGameMode();

		if (gameMode === currentGameMode) {
			return;
		}

		this.settings.set_string(KEYS.PreviousGameMode, currentGameMode.id);
		this.settings.set_string(KEYS.CurrentGameMode, gameMode.id);
	}

	destroy(): void {
		this.settings.disconnect(this.handle);
	}
}
