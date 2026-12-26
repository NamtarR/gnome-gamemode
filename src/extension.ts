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
		this.indicator = new SystemIndicator();
		const indicatorIcon = this.indicator._addIndicator();
		indicatorIcon.iconName = this.gameMode.icon;

		const toggle = new QuickMenuToggle();
		toggle.title = "Game Mode";
		toggle.subtitle = this.gameMode.title;
		toggle.iconName = this.gameMode.icon;
		toggle.checked = this.gameMode !== GameMode.Default;

		Object.values(GameMode).forEach((mode) => {
			const menuItem = new PopupImageMenuItem(mode.title, mode.icon);
			menuItem.connect("activate", (_) => {
				this.gameMode = mode;
				toggle.subtitle = mode.title;
				toggle.iconName = mode.icon;
				indicatorIcon.iconName = mode.icon;

				toggle.set_checked(this.gameMode !== GameMode.Default);
			});

			toggle.menu.addMenuItem(menuItem);
		});

		toggle.bind_property(
			"checked",
			this.indicator,
			"visible",
			GObject.BindingFlags.SYNC_CREATE,
		);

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

	selectGameMode(mode: GameMode): void {
		this.gameMode = mode;
	}
}
