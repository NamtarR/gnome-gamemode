import GObject from "gi://GObject";
import { Extension } from "resource:///org/gnome/shell/extensions/extension.js";
import * as Main from "resource:///org/gnome/shell/ui/main.js";
import { PopupImageMenuItem } from "resource:///org/gnome/shell/ui/popupMenu.js";
import {
	QuickMenuToggle,
	SystemIndicator,
} from "resource:///org/gnome/shell/ui/quickSettings.js";
import { GameMode } from "./gamemode.js";

export default class GameModeExtension extends Extension {
	private indicator: SystemIndicator | null = null;

	private gameMode: GameMode = GameMode.Default;

	enable(): void {
		const syncUiWithGameMode = () => {
			indicatorIcon.iconName = this.gameMode.icon;
			toggle.iconName = this.gameMode.icon;
			toggle.subtitle = this.gameMode.title;

			toggle.set_checked(this.gameMode !== GameMode.Default);
		};

		this.indicator = new SystemIndicator();
		const indicatorIcon = this.indicator._addIndicator();

		const toggle = new QuickMenuToggle();
		toggle.title = "Game Mode";
		toggle.connect("clicked", () => {
			this.gameMode =
				this.gameMode === GameMode.Default ? GameMode.Hdr : GameMode.Default;
			syncUiWithGameMode();
		});

		Object.values(GameMode).forEach((mode) => {
			const menuItem = new PopupImageMenuItem(mode.title, mode.icon);
			menuItem.connect("activate", (_) => {
				this.gameMode = mode;
				syncUiWithGameMode();
			});
			toggle.menu.addMenuItem(menuItem);
		});

		toggle.bind_property(
			"checked",
			this.indicator,
			"visible",
			GObject.BindingFlags.SYNC_CREATE,
		);

		syncUiWithGameMode();

		this.indicator.quickSettingsItems.push(toggle);

		Main.panel.statusArea.quickSettings?.addExternalIndicator(this.indicator);
	}

	disable(): void {
		this.indicator?.quickSettingsItems.forEach((item) => {
			item.destroy();
		});
		this.indicator?.destroy();
		this.indicator = null;
	}
}
