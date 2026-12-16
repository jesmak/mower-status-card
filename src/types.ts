import type { ActionConfig, LovelaceCardConfig } from "./hass";

/** The mower's companion entities the card can use, each found on its own or chosen in the editor. */
export const SLOTS = [
    "battery",
    "charging",
    "progress",
    "time_left",
    "elapsed",
    "error",
    "error_time",
    "rain",
    "positioning",
    "vision",
    "satellites",
    "blade_time",
    "blade_limit",
    "update",
    "mileage",
    "continue",
    "cancel",
    "picture",
] as const;

export type Slot = (typeof SLOTS)[number];

/** Written in place of an entity to turn a slot off, so what was found isn't used. */
export const NONE = "none";

export const LAYOUTS = ["full", "compact", "line"] as const;
export type Layout = (typeof LAYOUTS)[number];

/** Options of 1.x that 2.0 has nothing in place of, named in the card's error until they are removed. */
const REMOVED_OPTIONS = ["height_mode", "height", "max_height", "row_step", "scroll_indicator"];

export function removedOptions(config: object): string[] {
    return REMOVED_OPTIONS.filter((name) => name in config);
}

/** `auto` is the mower entity's own icon, `custom` is `icon`, and no icon without one. */
export const ICON_MODES = ["auto", "custom"] as const;
type IconMode = (typeof ICON_MODES)[number];

/** An icon without a mode is the user's own. */
export function iconModeOf(config: Pick<MowerStatusCardConfig, "icon_mode" | "icon">): IconMode {
    return config.icon_mode ?? (config.icon ? "custom" : "auto");
}

/** What a tap, a hold and a double tap do. A tap opens more-info by default, the others do nothing. */
export interface ActionsConfig {
    tap_action?: ActionConfig;
    hold_action?: ActionConfig;
    double_tap_action?: ActionConfig;
}

export interface MowerStatusCardConfig extends LovelaceCardConfig, ActionsConfig {
    /** The lawn_mower entity. */
    entity: string;
    /** The full card, the compact one without the ring or the picture, or a single line. */
    layout?: Layout;
    /** Replaces the device's name. One of only spaces is no name, and the mower's state takes its place. */
    name?: string;
    icon_mode?: IconMode | null;
    /** The user's own icon, with `icon_mode: custom`. */
    icon?: string;
    /** Whether the icon takes the colour of the mower's state. Left out, it does. */
    icon_color?: boolean;
    /** A picture of the mower turns the card's picture layout on. False keeps the gauge layout even when one is found. */
    show_image?: boolean;
    /** A picture of its own: any address the browser can load, such as /local/mower.png. */
    image?: string;
    /** For a Mammotion mower: the white model's picture, where ha-mammotion-assets has one. */
    image_variant?: "default" | "white";
    /** False leaves out the cancel button, and Home Assistant's stop where the mower has no cancel. */
    show_cancel?: boolean;
    /** The blade limit for a mower that reports none of its own. */
    blade_warning_hours?: number;
    /** Only what differs from what the card finds by itself: an entity in place of the found one, or "none". */
    entities?: Partial<Record<Slot, string>>;
}

/** Something wrong with the mower, shown as a pill or a mark. The most severe come first. */
export interface Notice {
    id: "error" | "positioning" | "blade" | "missing" | "rain" | "update";
    level: "red" | "amber" | "blue";
    /** Values for the pill's and the popup's texts. */
    values: Record<string, string>;
}
