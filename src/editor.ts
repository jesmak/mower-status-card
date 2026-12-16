/**
 * The card's visual editor: the layout, the mower's name on the card, the icon, the mower, the companion entities the card
 * found on it, each of which can be swapped or turned off, its picture, the blade limit, the cancel button and the
 * actions. Only what differs from what was found is written.
 */
import { LitElement, css, html, nothing } from "lit";
import type { CSSResultGroup, TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";

import { dropdown, editorHelperStyle, helperOf, interactionsSection, layoutField } from "./editor-parts";
import type { HomeAssistant } from "./hass";
import { browserLanguage, translate } from "./localize/localize";
import { SLOT_DOMAINS, detectSlots, platformOf, slotChanges } from "./slots";
import { ICON_MODES, LAYOUTS, NONE, SLOTS, iconModeOf } from "./types";
import type { MowerStatusCardConfig, Slot } from "./types";

interface SchemaEntry {
    name: string;
}

const DEFAULTS: Record<string, unknown> = {
    layout: "full",
    icon_color: true,
    show_image: true,
    show_cancel: true,
    image_variant: "default",
};

/**
 * The layout, the name on a layout that shows it, the icon, whose colour is asked only while there is one, and the mower,
 * before the companion entities found on it.
 */
function sourceSchema(config: MowerStatusCardConfig, text: (key: string) => string) {
    const custom = iconModeOf(config) === "custom";
    return [
        layoutField(LAYOUTS, text),
        ...(config.layout === "line" ? [] : [{ name: "name", selector: { text: {} } }]),
        dropdown("icon_mode", ICON_MODES, text),
        ...(custom ? [{ name: "icon", selector: { icon: {} } }] : []),
        ...(custom && !config.icon ? [] : [{ name: "icon_color", selector: { boolean: {} } }]),
        { name: "entity", required: true, selector: { entity: { domain: "lawn_mower" } } },
    ];
}

/** After the companion entities: the picture, which is the full layout's only, the blade limit, the cancel button and the actions. */
function restSchema(config: MowerStatusCardConfig, mammotion: boolean, text: (key: string) => string) {
    const full = (config.layout ?? "full") === "full";
    return [
        ...(full ? [pictureSchema(mammotion, text)] : []),
        { name: "blade_warning_hours", selector: { number: { min: 0, max: 5000, step: 1, mode: "box", unit_of_measurement: "h" } } },
        { name: "show_cancel", selector: { boolean: {} } },
        interactionsSection(),
    ];
}

function pictureSchema(mammotion: boolean, text: (key: string) => string) {
    return {
        type: "expandable",
        name: "",
        flatten: true,
        title: text("editor.picture"),
        icon: "mdi:image-outline",
        schema: [
            { name: "show_image", selector: { boolean: {} } },
            { name: "image", selector: { text: {} } },
            ...(mammotion ? [dropdown("image_variant", ["default", "white"], text)] : []),
        ],
    };
}

const SLOTS_SCHEMA = SLOTS.map((slot) => ({ name: slot, selector: { entity: { domain: SLOT_DOMAINS[slot] } } }));

@customElement("mower-status-card-editor")
export class MowerStatusCardEditor extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    @state() private config: MowerStatusCardConfig = { type: "custom:mower-status-card", entity: "" };

    public setConfig(config: MowerStatusCardConfig): void {
        this.config = { ...config };
    }

    protected render(): TemplateResult | typeof nothing {
        if (!this.hass) {
            return nothing;
        }
        const data = { ...DEFAULTS, ...this.config, icon_mode: iconModeOf(this.config) };
        const mammotion = !!this.config.entity && platformOf(this.hass, this.config.entity) === "mammotion";
        const form = (schema: unknown[]) =>
            html`<ha-form
                .hass=${this.hass}
                .data=${data}
                .schema=${schema}
                .computeLabel=${(entry: SchemaEntry) => this.text(`editor.${entry.name}`)}
                .computeHelper=${(entry: SchemaEntry) => this.helper(entry.name)}
                @value-changed=${this.mainChanged}
            ></ha-form>`;
        // The companion entities belong to the mower, so they come right after it, between two forms.
        return html`${form(sourceSchema(this.config, (key) => this.text(key)))} ${this.config.entity ? this.slotsPanel() : nothing}
        ${form(restSchema(this.config, mammotion, (key) => this.text(key)))}`;
    }

    /** Each slot shows what is used: the found entity, the one chosen instead, or nothing when it was turned off. */
    private slotsPanel(): TemplateResult {
        const found = detectSlots(this.hass!, this.config.entity);
        const chosen: Partial<Record<Slot, string>> = { ...found };
        for (const [slot, entity] of Object.entries(this.config.entities ?? {}) as Array<[Slot, string]>) {
            chosen[slot] = entity === NONE ? "" : entity;
        }
        return html`
            <ha-expansion-panel outlined .header=${this.text("editor.entities")} .leftChevron=${true}>
                <ha-icon slot="leading-icon" icon="mdi:format-list-bulleted"></ha-icon>
                <p class="editor-helper">${this.text("editor.entities_helper")}</p>
                <ha-form
                    .hass=${this.hass}
                    .data=${chosen}
                    .schema=${SLOTS_SCHEMA}
                    .computeLabel=${(entry: SchemaEntry) => this.text(`slot.${entry.name}`)}
                    @value-changed=${(event: CustomEvent<{ value: Partial<Record<Slot, string>> }>) =>
                        this.slotsChanged(found, event.detail.value)}
                ></ha-form>
            </ha-expansion-panel>
        `;
    }

    static get styles(): CSSResultGroup {
        return [
            editorHelperStyle,
            css`
                ha-expansion-panel {
                    display: block;
                    margin: 24px 0;
                }
            `,
        ];
    }

    private mainChanged(event: CustomEvent<{ value: MowerStatusCardConfig }>): void {
        const config: MowerStatusCardConfig = { ...event.detail.value };
        // Another mower has entities, a model, a picture, a name and blades of its own, so what was set for the last one goes.
        if (config.entity !== this.config.entity) {
            delete config.entities;
            delete config.image_variant;
            delete config.image;
            delete config.name;
            delete config.blade_warning_hours;
        }
        // The mower's own icon needs no icon, and an icon kept in the YAML would turn the mode back.
        if (config.icon_mode === ICON_MODES[0]) {
            delete config.icon_mode;
            delete config.icon;
        }
        for (const key of ["name", "icon", "image", "blade_warning_hours"] as const) {
            if (config[key] === "" || config[key] === undefined || config[key] === null || config[key] === 0) {
                delete config[key];
            }
        }
        // The defaults are shown in the form but left out of the configuration.
        for (const [key, value] of Object.entries(DEFAULTS)) {
            if (config[key] === value || config[key] === undefined || config[key] === null) {
                delete config[key];
            }
        }
        this.fire(config);
    }

    private slotsChanged(found: Partial<Record<Slot, string>>, chosen: Partial<Record<Slot, string>>): void {
        const config: MowerStatusCardConfig = { ...this.config };
        const changes = slotChanges(found, chosen, this.config.entities);
        if (Object.keys(changes).length) {
            config.entities = changes;
        } else {
            delete config.entities;
        }
        this.fire(config);
    }

    private fire(config: MowerStatusCardConfig): void {
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
    }

    private text(key: string): string {
        return translate(this.language(), key);
    }

    private helper(name: string): string | undefined {
        return helperOf((key) => this.text(key), name);
    }

    private language(): string {
        return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "mower-status-card-editor": MowerStatusCardEditor;
    }
}
