import Gio from "gi://Gio";
import GLib from "gi://GLib";

const DisplayConfig = {
	BusName: "org.gnome.Mutter.DisplayConfig",
	ObjectPath: "/org/gnome/Mutter/DisplayConfig",
	InterfaceName: "org.gnome.Mutter.DisplayConfig",
	GetStateMethodName: "GetCurrentState",
	GetStateReturnType:
		"(ua((ssss)a(siiddada{sv})a{sv})a(iiduba(ssss)a{sv})a{sv})",
	ApplyStateMethodName: "ApplyMonitorsConfig",
	ApplyStateParameterType: "(uua(iiduba(ssa{sv}))a{sv})",
};

// (u a(...) a(...) a{...})
type GetCurrentStateResult = [
	serial: number,
	monitors: Monitor[],
	logicalMonitors: LogicalMonitorState[],
	properties: CurrentStateProperties,
];

// (u u a(...) a{...})
type ApplyMonitorsConfigRequest = [
	serial: number,
	method: number,
	logicalMonitors: LogicalMonitorConfig[],
	properties: ApplyConfigurationProperties,
];

// ((...) a(...) a{...})
type Monitor = [
	info: MonitorInfo,
	modes: MonitorMode[],
	properties: MonitorProperties,
];

// (s s s s)
type MonitorInfo = [
	connector: string,
	vendor: string,
	product: string,
	serial: string,
];

// a(s i i d d ad a{...})
type MonitorMode = [
	id: string,
	width: number,
	height: number,
	refreshRate: number,
	preferredScale: number,
	supportedScales: number[],
	properties?: MonitorModeProperties,
];

// a{sv}
type MonitorModeProperties = {
	"is-current": boolean;
	"is-preferred": boolean;
	"is-interlaced": boolean;
	"refresh-rate-mode"?: string;
};

// a{sv}
type MonitorProperties = {
	"width-mm": number;
	"height-mm": number;
	"is-underscanning": boolean;
	"max-screen-size": [number, number];
	"is-builtin": boolean;
	"display-name": string;
	"privacy-screen-state": [boolean, boolean];
	"min-refresh-rate": number;
	"is-for-lease": boolean;
	"color-mode": number;
	"supported-color-modes"?: number[];
	"rgb-range": number;
};

// a{sv}
type CurrentStateProperties = {
	"layout-mode"?: number;
	"supports-changing-layout-mode"?: boolean;
	"global-scale-required"?: boolean;
};

// a(i i d u b a(...) a{...})
type LogicalMonitorState = [
	xPosition: number,
	yPosition: number,
	scale: number,
	transform: number,
	primary: boolean,
	monitors: MonitorInfo[],
	properties: Record<string, unknown>,
];

type LogicalMonitorConfig = [
	xPosition: number,
	yPosition: number,
	scale: number,
	transform: number,
	primary: boolean,
	monitors: MonitorConfig[],
];

// a(s s a{...})
type MonitorConfig = [
	connector: string,
	modeId: string,
	properties: MonitorConfigProperties,
];

// a{sv}
type MonitorConfigProperties = {
	underscanning: boolean;
	"color-mode": number;
};

// a{sv}
type ApplyConfigurationProperties = {
	"layout-mode"?: number;
	"monitors-for-lease": MonitorInfo[];
};

async function getCurrentState(): Promise<GetCurrentStateResult> {
	const packedResult = await Gio.DBus.session.call(
		DisplayConfig.BusName,
		DisplayConfig.ObjectPath,
		DisplayConfig.InterfaceName,
		DisplayConfig.GetStateMethodName,
		null,
		GLib.VariantType.new(DisplayConfig.GetStateReturnType),
		Gio.DBusCallFlags.NONE,
		-1,
		null,
	);

	return packedResult.recursiveUnpack<GetCurrentStateResult>();
}

async function applyMonitorsConfig(
	request: ApplyMonitorsConfigRequest,
): Promise<void> {
	const packedRequest = new GLib.Variant(
		DisplayConfig.ApplyStateParameterType,
		request,
	);

	return Gio.DBus.session
		.call(
			DisplayConfig.BusName,
			DisplayConfig.ObjectPath,
			DisplayConfig.InterfaceName,
			DisplayConfig.ApplyStateMethodName,
			packedRequest,
			null,
			Gio.DBusCallFlags.NONE,
			-1,
			null,
		)
		.then();
}

const ColorMode = {
	default: 0,
	bt2100: 1,
	sdrNative: 2,
};

export type HdrState = {
	available: boolean;
	enabled: boolean;
};

export async function getHdrState(): Promise<HdrState> {
	const [_, monitors, logicalMonitors, __] = await getCurrentState();
	const primaryLogicalMonitor = logicalMonitors.find((logicalMonitor) => {
		// logicalMonitor.primary
		return logicalMonitor[4];
	});

	if (!primaryLogicalMonitor) {
		throw Error("No primary logical monitor found");
	}

	const primaryMonitors = monitors.filter((monitor) => {
		return primaryLogicalMonitor[5].some((actualMonitor) => {
			return actualMonitor[0] === monitor[0][0];
		});
	});

	if (primaryMonitors.length === 0) {
		throw Error("No primary monitor found");
	}

	if (primaryLogicalMonitor[5].length !== primaryMonitors.length) {
		throw Error("One or more of primary monitors not found");
	}

	const hdrAvailable = primaryMonitors.every((monitor) => {
		// monitor.properties.supported-color-modes
		const supportedColorModes = monitor[2]["supported-color-modes"] ?? [
			ColorMode.default,
		];
		return supportedColorModes.includes(ColorMode.bt2100);
	});

	const hdrEnabled = primaryMonitors.every((monitor) => {
		// monitor.properties.color-mode
		return monitor[2]["color-mode"] === ColorMode.bt2100;
	});

	return {
		available: hdrAvailable,
		enabled: hdrEnabled,
	};
}

export async function setHdrState(enabled: boolean): Promise<HdrState> {
	throw Error();
}
