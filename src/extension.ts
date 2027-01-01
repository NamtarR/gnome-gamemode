import GObject from "gi://GObject";
import { Extension } from "resource:///org/gnome/shell/extensions/extension.js";
import * as Main from "resource:///org/gnome/shell/ui/main.js";
import { PopupImageMenuItem } from "resource:///org/gnome/shell/ui/popupMenu.js";
import {
	QuickMenuToggle,
	SystemIndicator,
} from "resource:///org/gnome/shell/ui/quickSettings.js";
import { GameMode } from "./gamemode.js";
import { getHdrState, setHdrState } from "./hdr.js";
import { GameModeSettings } from "./settings.js";

export default class GameModeExtension extends Extension {
	private indicator: SystemIndicator | null = null;
	private settings: GameModeSettings | null = null;

	enable(): void {
		// Every time GameMode is saved to settings, this will sync UI with current value
		const settings = new GameModeSettings(this.getSettings(), (gameMode) => {
			const hdrEnabled = gameMode === GameMode.Hdr;

			setHdrState(hdrEnabled).then((hdrState) => {
				if (hdrState.enabled === hdrEnabled) {
					syncUiWithGameMode(gameMode);
				}
			});
		});
		this.settings = settings;

		// Set correct UI state according to selected GameMode
		const syncUiWithGameMode = (gameMode: GameMode) => {
			indicatorIcon.iconName = gameMode.icon;
			toggle.iconName = gameMode.icon;
			toggle.subtitle = gameMode.title;

			toggle.set_checked(gameMode !== GameMode.Default);
		};

		this.indicator = new SystemIndicator();
		const indicatorIcon = this.indicator._addIndicator();

		const toggle = new QuickMenuToggle();
		toggle.title = "Game Mode";
		toggle.connect("clicked", () => {
			const currentGameMode = settings.getCurrentGameMode();

			// Toggle GameMode between Default and what was previously used
			if (currentGameMode === GameMode.Default) {
				const previousGameMode = settings.getPreviousGameMode();
				settings.setCurrentGameMode(
					previousGameMode === GameMode.Default
						? GameMode.Hdr
						: previousGameMode,
				);
			} else {
				settings.setCurrentGameMode(GameMode.Default);
			}
		});

		Object.values(GameMode).forEach((gameMode) => {
			const menuItem = new PopupImageMenuItem(gameMode.title, gameMode.icon);
			menuItem.connect("activate", (_) => {
				settings.setCurrentGameMode(gameMode);
			});
			toggle.menu.addMenuItem(menuItem);

			if (gameMode === GameMode.Hdr) {
				getHdrState().then((hdrState) => {
					menuItem.sensitive = hdrState.available;
				});
			}
		});

		toggle.bind_property(
			"checked",
			this.indicator,
			"visible",
			GObject.BindingFlags.SYNC_CREATE,
		);

		syncUiWithGameMode(settings.getCurrentGameMode());

		this.indicator.quickSettingsItems.push(toggle);

		Main.panel.statusArea.quickSettings?.addExternalIndicator(this.indicator);
	}

	disable(): void {
		this.settings?.destroy();
		this.settings = null;
		this.indicator?.quickSettingsItems.forEach((item) => {
			item.destroy();
		});
		this.indicator?.destroy();
		this.indicator = null;
	}
}
