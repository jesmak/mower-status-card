import { afterEach, describe, expect, it } from "vitest";

import "../src/editor";
import type { MowerStatusCardEditor } from "../src/editor";
import type { MowerStatusCardConfig } from "../src/types";
import { mockHass } from "./fixtures";

const SET = {
    type: "custom:mower-status-card",
    entity: "lawn_mower.matti",
    name: "Matti",
    image: "/local/mower.png",
    image_variant: "white",
    blade_warning_hours: 120,
    entities: { rain: "binary_sensor.weather_station_rain" },
} as MowerStatusCardConfig;

let editor: MowerStatusCardEditor;

/** What the editor saves when Home Assistant's main form hands it `value`, which holds all of the form's data. */
async function save(config: MowerStatusCardConfig, value: Record<string, unknown>): Promise<unknown> {
    editor = document.createElement("mower-status-card-editor") as MowerStatusCardEditor;
    editor.setConfig(config);
    editor.hass = mockHass();
    document.body.append(editor);
    await editor.updateComplete;
    let saved: unknown;
    editor.addEventListener("config-changed", (event) => (saved = (event as CustomEvent).detail.config));
    editor.shadowRoot!.querySelector("ha-form")!.dispatchEvent(new CustomEvent("value-changed", { detail: { value } }));
    return saved;
}

afterEach(() => editor?.remove());

describe("the card's editor", () => {
    it("keeps only what differs from the defaults, and what the form doesn't show", async () => {
        const value = {
            ...SET,
            layout: "full",
            name: "",
            show_image: true,
            show_cancel: false,
            image_variant: "default",
        };
        expect(await save(SET, value)).toEqual({
            type: "custom:mower-status-card",
            entity: "lawn_mower.matti",
            image: "/local/mower.png",
            blade_warning_hours: 120,
            entities: { rain: "binary_sensor.weather_station_rain" },
            show_cancel: false,
        });
    });

    it("drops what was set for one mower when another is chosen", async () => {
        expect(await save(SET, { ...SET, entity: "lawn_mower.rosie", show_image: false, layout: "line" })).toEqual({
            type: "custom:mower-status-card",
            entity: "lawn_mower.rosie",
            show_image: false,
            layout: "line",
        });
    });

    it("leaves the picture out of the form for a layout without one, and keeps what was set for it", async () => {
        const compact = { ...SET, layout: "compact" } as MowerStatusCardConfig;
        const saved = await save(compact, { ...compact, show_cancel: false });
        // The editor's own forms, not the companion entities' one inside their panel.
        const forms = [...editor.shadowRoot!.children].filter((child) => child.tagName === "HA-FORM");
        const schema = forms.flatMap((form) => (form as unknown as { schema: Array<{ name: string }> }).schema);
        expect(schema.map((entry) => entry.name)).toEqual(["layout", "name", "entity", "blade_warning_hours", "show_cancel"]);
        expect(JSON.stringify(schema)).not.toContain("show_image");
        expect(saved).toMatchObject({ layout: "compact", image: "/local/mower.png", image_variant: "white", show_cancel: false });
    });
});
