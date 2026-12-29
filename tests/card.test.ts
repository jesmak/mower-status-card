import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { HomeAssistant } from "../src/hass";
import { browserLanguage, translate } from "../src/localize/localize";
import "../src/mower-status-card";
import type { MowerStatusCard } from "../src/mower-status-card";
import type { MowerStatusCardConfig } from "../src/types";
import { NOW, mockHass } from "./fixtures";

async function card(state: HomeAssistant, config: Partial<MowerStatusCardConfig> = {}, layout?: string): Promise<MowerStatusCard> {
    const element = document.createElement("mower-status-card");
    element.setConfig({
        type: "custom:mower-status-card",
        entity: "lawn_mower.matti",
        show_image: false,
        ...config,
    } as MowerStatusCardConfig);
    element.hass = state;
    element.layout = layout;
    document.body.append(element);
    await element.updateComplete;
    return element;
}

function root(element: MowerStatusCard): ShadowRoot {
    return element.shadowRoot!;
}

function text(element: Element | null | undefined): string {
    return (element?.textContent ?? "").replace(/\s+/g, " ").trim();
}

function buttons(element: MowerStatusCard): HTMLButtonElement[] {
    return [...root(element).querySelectorAll<HTMLButtonElement>(".buttons button")];
}

/** The full layout's pills in words, which happy-dom, laying nothing out, never turns into marks. */
function shownPills(element: MowerStatusCard): HTMLElement[] {
    return [...root(element).querySelectorAll<HTMLElement>(".pill:not(.aside)")];
}

/** The text of the popup a pill opens, closed again after. */
function tipOf(element: MowerStatusCard, pill: HTMLElement): string {
    pill.click();
    const shown = text(root(element).querySelector(".tip .tip-text"));
    pill.click();
    return shown;
}

const RAIN = { "binary_sensor.matti_rain": { state: "on" } };

function lowBatteryStates(minutesAgo = 60) {
    return {
        "sensor.matti_last_error": { state: "mcu: akku on vähissä" },
        "sensor.matti_last_error_time": { state: new Date(NOW - minutesAgo * 60_000).toISOString() },
    };
}

function lowBattery(mowerState: string, minutesAgo = 60): HomeAssistant {
    return mockHass({ "lawn_mower.matti": { state: mowerState }, ...lowBatteryStates(minutesAgo) });
}

describe("mower-status-card", () => {
    beforeEach(() => {
        vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
    });

    afterEach(() => {
        vi.restoreAllMocks();
        localStorage.clear();
        vi.unstubAllGlobals();
        vi.useRealTimers();
        document.body.innerHTML = "";
    });

    it("follows its size again after a move that also hands it a new hass", async () => {
        const observed: Element[] = [];
        vi.stubGlobal(
            "ResizeObserver",
            class {
                observe = (element: Element) => observed.push(element);
                unobserve = () => undefined;
                disconnect = () => observed.splice(0);
            },
        );
        const element = await card(mockHass());
        vi.unstubAllGlobals();
        const shown = element.shadowRoot!.querySelector("ha-card");
        expect(observed).toContain(shown);
        element.remove();
        expect(observed).toHaveLength(0);
        document.body.append(element);
        element.hass = { ...element.hass! };
        await element.updateComplete;
        expect(observed).toContain(shown);
    });

    it("refuses a configuration without a lawn mower", () => {
        const element = document.createElement("mower-status-card");
        expect(() => element.setConfig({ type: "custom:mower-status-card", entity: "sensor.matti_battery" })).toThrow();
    });

    it("shows its picker stub with no lawn mower as a hint", async () => {
        const state = { ...mockHass(), states: {}, entities: {} };
        const stub = (customElements.get("mower-status-card") as unknown as typeof MowerStatusCard).getStubConfig(state);
        expect(stub).toEqual({ entity: "" });
        const element = await card(state, stub as Partial<MowerStatusCardConfig>);
        expect(text(root(element).querySelector(".look-message-words"))).toBe(translate("fi", "common.no_mower"));
        expect(root(element).querySelector(".look-ids")).toBeNull();
    });

    it("names the options 1.x had that it no longer reads, until they are removed", () => {
        const element = document.createElement("mower-status-card");
        expect(() =>
            element.setConfig({ type: "custom:mower-status-card", entity: "lawn_mower.matti", height_mode: "max", row_step: "half" }),
        ).toThrow(translate(browserLanguage(), "common.removed_options").replace("{options}", "height_mode, row_step"));
    });

    it("refuses a layout it doesn't have", () => {
        const element = document.createElement("mower-status-card");
        expect(() =>
            element.setConfig({
                type: "custom:mower-status-card",
                entity: "lawn_mower.matti",
                layout: "tiny",
            } as unknown as MowerStatusCardConfig),
        ).toThrow(translate(browserLanguage(), "common.invalid_layout"));
    });

    it.each([
        ["icon_mode", "own"],
        ["icon_color", "yes"],
    ])("refuses a wrong value of %s", (option, value) => {
        const element = document.createElement("mower-status-card");
        const config = { type: "custom:mower-status-card", entity: "lawn_mower.matti", [option]: value };
        expect(() => element.setConfig(config as unknown as MowerStatusCardConfig)).toThrow(
            translate(browserLanguage(), `common.invalid_${option}`),
        );
    });

    it.each<[string, Partial<MowerStatusCardConfig>, number, string]>([
        ["full", {}, 4, "height: 248px"],
        ["compact", { layout: "compact" }, 3, "height: 184px"],
        ["line", { layout: "line" }, 1, "height: 56px"],
    ])(
        "takes the rows of its %s layout, which the layout tab can't change, and holds itself to them",
        async (_name, config, rows, style) => {
            const element = await card(mockHass(RAIN), config);
            expect(element.getGridOptions()).toEqual({
                columns: 12,
                min_columns: 9,
                max_columns: 12,
                rows,
                min_rows: rows,
                max_rows: rows,
            });
            expect(element.getCardSize()).toBe(rows);
            expect(root(element).querySelector("ha-card")!.getAttribute("style")).toBe(style);
        },
    );

    it("keeps its rows for a missing mower", async () => {
        const element = await card(mockHass(), { entity: "lawn_mower.otto", layout: "compact" });
        expect(root(element).querySelector("ha-card")!.getAttribute("style")).toBe("height: 184px");
        expect(text(root(element).querySelector(".look-message-words"))).toBe(translate("fi", "common.no_entity"));
        expect(text(root(element).querySelector(".look-ids"))).toBe("lawn_mower.otto");
    });

    it("heads a missing mower with the icon and the user's own name alone, and a line with neither", async () => {
        const missing = async (config: Partial<MowerStatusCardConfig>) =>
            root(await card(mockHass(), { entity: "lawn_mower.otto", ...config }));
        const named = await missing({ name: "Otto", icon: "mdi:grass" });
        expect(named.querySelector(".look-disc ha-icon")!.getAttribute("icon")).toBe("mdi:grass");
        expect(text(named.querySelector(".look-title"))).toBe("Otto");
        expect(named.querySelector(".state-pill")).toBeNull();
        expect(text((await missing({ name: " " })).querySelector(".look-title"))).toBe("");
        expect(text((await missing({ name: 2026 as unknown as string })).querySelector(".look-title"))).toBe("2026");
        expect((await missing({ icon_mode: "custom" })).querySelector(".look-header")).toBeNull();
        const line = await missing({ name: "Otto", icon: "mdi:grass", layout: "line" });
        expect(line.querySelector(".look-disc")).toBeNull();
        expect(line.querySelector("ha-card")!.textContent).not.toContain("Otto");
        expect(text(line.querySelector(".look-message-words"))).toBe(translate("fi", "common.no_entity"));
    });

    it("leaves out a battery and a distance whose sensors have no value", async () => {
        const state = mockHass({ "sensor.matti_battery": { state: "unavailable" }, "sensor.matti_mileage": { state: "unknown" } });
        const full = await card(state);
        expect(text(root(full).querySelector(".texts"))).not.toMatch(/unavailable|unknown|yhteensä/);
        const compact = await card(state, { layout: "compact" });
        expect(text(root(compact).querySelector(".status-text"))).not.toContain("unavailable");
        const line = await card(state, { layout: "line" });
        expect(root(line).querySelector(".look-rest-item")).toBeNull();
    });

    it("keeps the pills that fit on their line in words, marks the rest after them, and words again once all fit", async () => {
        const element = await card(
            mockHass({ ...RAIN, ...lowBatteryStates(), "update.matti_firmware": { state: "on", attributes: { latest_version: "1.3.0" } } }),
        );
        const haCard = root(element).querySelector<HTMLElement>("ha-card")!;
        const box = root(element).querySelector<HTMLElement>(".pills")!;
        Object.defineProperty(haCard, "offsetWidth", { value: 500, configurable: true });
        Object.defineProperty(box, "clientWidth", { value: 466, configurable: true });
        const widen = (width: number) =>
            box
                .querySelectorAll<HTMLElement>(".pill")
                .forEach((pill) => Object.defineProperty(pill, "offsetWidth", { value: width, configurable: true }));
        const measure = async () => {
            (element as unknown as { measure(): void }).measure();
            await element.updateComplete;
        };
        widen(200);
        await measure();
        expect(shownPills(element).map((pill) => text(pill))).toEqual(["Virhe", "Sataa"]);
        expect([...box.querySelectorAll(".mark")].map((mark) => mark.getAttribute("aria-label"))).toEqual(["Päivitys"]);
        widen(140);
        await measure();
        expect(shownPills(element)).toHaveLength(3);
        expect(box.querySelector(".mark")).toBeNull();
    });

    it.each(["full", "compact", "line"] as const)("draws the %s layout no more once it is measured", async (layout) => {
        const element = await card(mockHass(RAIN), { layout });
        Object.defineProperty(root(element).querySelector("ha-card")!, "offsetWidth", { value: 500, configurable: true });
        const frames = async (count: number) => {
            for (let i = 0; i < count; i++) await new Promise((resolve) => requestAnimationFrame(resolve));
        };
        element.requestUpdate();
        await frames(8);
        const updates = vi.spyOn(element as unknown as { updated: () => void }, "updated");
        await frames(8);
        expect(updates).not.toHaveBeenCalled();
    });

    it("names the entities of its configuration that aren't there in a pill's popup, each once", async () => {
        const entities = { rain: "binary_sensor.no_rain", blade_time: "sensor.no_blades", blade_limit: "sensor.no_blades" };
        const element = await card(mockHass(), { entities: { ...entities, mileage: "none" } });
        const [pill] = shownPills(element);
        expect(text(pill)).toBe("2 entiteettiä ei löydy");
        expect(tipOf(element, pill)).toBe("binary_sensor.no_rain sensor.no_blades");
        const one = await card(mockHass(), { entities: { rain: "binary_sensor.no_rain" } });
        expect(shownPills(one).map((shown) => text(shown))).toEqual(["Entiteettiä ei löydy"]);
    });

    it("says there are no problems where the pills would be", async () => {
        const element = await card(mockHass());
        expect(root(element).querySelectorAll(".pill:not(.aside)")).toHaveLength(0);
        expect(text(root(element).querySelector(".pills"))).toBe("Ei ongelmia");
    });

    it("opens a problem's text in a popup on a click, opens nothing by itself, and closes it on another click", async () => {
        const element = await card(lowBattery("docked"));
        const tip = root(element).querySelector<HTMLElement>(".tip")!;
        expect(tip.hidden).toBe(true);
        const pill = shownPills(element)[0];
        expect(text(pill)).toBe("Virhe");
        pill.click();
        expect(tip.hidden).toBe(false);
        expect(tip.classList.contains("pinned")).toBe(true);
        expect(text(tip.querySelector(".tip-title"))).toBe("Virhe");
        expect(text(tip.querySelector(".tip-text"))).toBe("Tänään klo 14.00. Akku on vähissä");
        pill.click();
        expect(tip.hidden).toBe(true);
    });

    it("closes a pinned popup on a click elsewhere in the card, and keeps it on a click inside it", async () => {
        const element = await card(mockHass(RAIN));
        shownPills(element)[0].click();
        const tip = root(element).querySelector<HTMLElement>(".tip")!;
        tip.querySelector<HTMLElement>(".tip-text")!.click();
        expect(tip.hidden).toBe(false);
        root(element).querySelector<HTMLElement>(".texts")!.click();
        expect(tip.hidden).toBe(true);
    });

    it("closes a pinned popup on a click elsewhere on the page", async () => {
        const element = await card(mockHass(RAIN));
        const elsewhere = document.createElement("div");
        document.body.append(elsewhere);
        shownPills(element)[0].click();
        const tip = root(element).querySelector<HTMLElement>(".tip")!;
        expect(tip.hidden).toBe(false);
        elsewhere.click();
        expect(tip.hidden).toBe(true);
    });

    it("shows the problems as marks in the compact layout and on the line, each opening its popup", async () => {
        for (const layout of ["compact", "line"] as const) {
            const element = await card(mockHass(RAIN), { layout });
            const mark = root(element).querySelector<HTMLElement>(".mark")!;
            expect(mark.getAttribute("aria-label")).toBe("Sataa");
            mark.click();
            expect(text(root(element).querySelector(".tip .tip-title"))).toBe("Sataa");
            element.remove();
        }
    });

    it("marks the compact layout's problems as room allows, the last with their count, and more again on a wider card", async () => {
        const firmware = { "update.matti_firmware": { state: "on", attributes: { latest_version: "1.3.0" } } };
        const element = await card(mockHass({ ...RAIN, ...lowBatteryStates(), ...firmware }), { layout: "compact" });
        const haCard = root(element).querySelector<HTMLElement>("ha-card")!;
        const status = root(element).querySelector<HTMLElement>(".status")!;
        const statusText = root(element).querySelector<HTMLElement>(".status-text")!;
        const size = (part: HTMLElement, property: string, value: number) =>
            Object.defineProperty(part, property, { value, configurable: true });
        const measure = async () => {
            (element as unknown as { measure(): void }).measure();
            await element.updateComplete;
        };
        // The text fills what the marks leave it, so it is never narrower than that room, however short it is.
        const gap = parseFloat(getComputedStyle(status).columnGap) || 0;
        const marks = () => [...status.querySelectorAll(".mark")];
        let line = 300;
        Object.defineProperty(status, "clientWidth", { get: () => line, configurable: true });
        Object.defineProperty(statusText, "scrollWidth", {
            get: () => Math.max(250, line - marks().length * 28 + 4 - gap),
            configurable: true,
        });
        size(haCard, "offsetWidth", 500);
        await measure();
        expect(marks()).toHaveLength(1);
        expect(text(marks()[0].querySelector(".badge"))).toBe("3");
        line = 600;
        size(haCard, "offsetWidth", 800);
        await measure();
        await measure();
        expect(marks()).toHaveLength(3);
        expect(status.querySelector(".badge")).toBeNull();
    });

    it("gives the compact status its whole text as its tooltip", async () => {
        const element = await card(mockHass({ "lawn_mower.matti": { state: "mowing" } }), { layout: "compact" });
        const statusText = root(element).querySelector<HTMLElement>(".status-text")!;
        expect(statusText.title).toBe(statusText.textContent);
    });

    it("closes a popup the pointer or the keyboard opened once focus leaves its part, and keeps a pinned one", async () => {
        const element = await card(mockHass(RAIN));
        const pill = shownPills(element)[0];
        const tip = root(element).querySelector<HTMLElement>(".tip")!;
        pill.dispatchEvent(new PointerEvent("pointerover", { bubbles: true, composed: true, pointerType: "mouse" }));
        expect(tip.hidden).toBe(false);
        pill.dispatchEvent(new FocusEvent("focusout", { bubbles: true, composed: true, relatedTarget: buttons(element)[0] }));
        expect(tip.hidden).toBe(true);
        pill.click();
        pill.dispatchEvent(new FocusEvent("focusout", { bubbles: true, composed: true, relatedTarget: buttons(element)[0] }));
        expect(tip.hidden).toBe(false);
    });

    it("draws the line's buttons as icons, named for a screen reader", async () => {
        const element = await card(mockHass({ "lawn_mower.matti": { state: "mowing" } }), { layout: "line" });
        const labels = [...root(element).querySelectorAll<HTMLButtonElement>(".line-buttons button")].map((button) =>
            button.getAttribute("aria-label"),
        );
        expect(labels).toEqual(["Tauko", "Peru tehtävä", "Telakkaan"]);
        expect(text(root(element).querySelector(".line-buttons"))).toBe("");
    });

    it("offers a new task at the dock, with cancel and dock greyed", async () => {
        const element = await card(mockHass());
        const [main, cancel, dock] = buttons(element);
        expect(text(main)).toBe("Aloita uusi tehtävä");
        expect(cancel.disabled).toBe(true);
        expect(dock.disabled).toBe(true);
        expect([text(root(element).querySelector(".ring b")), text(root(element).querySelector(".ring span"))]).toEqual(["94 %", "akku"]);
        expect(text(root(element).querySelector(".name"))).toBe("Matti");
        expect(text(root(element).querySelector(".state-pill"))).toBe("docked, lataa");
    });

    it("names a mower without a device as Home Assistant composes its name, or by its friendly name before that", async () => {
        const state = mockHass({ "lawn_mower.matti": { attributes: { friendly_name: "Old Matti", supported_features: 15 } } });
        state.devices = {};
        expect(text(root(await card(state)).querySelector(".name"))).toBe("Old Matti");
        state.formatEntityName = () => "Matti";
        expect(text(root(await card(state)).querySelector(".name"))).toBe("Matti");
    });

    it("shows the task's progress and time left while mowing, with pause leading", async () => {
        const element = await card(
            mockHass({
                "lawn_mower.matti": { state: "mowing" },
                "sensor.matti_progress": { state: "46" },
                "sensor.matti_time_left": { state: "38" },
                "sensor.matti_elapsed": { state: "32" },
                "binary_sensor.matti_charging": { state: "off" },
            }),
        );
        expect(text(buttons(element)[0])).toBe("Tauko");
        expect(buttons(element)[1].disabled).toBe(false);
        expect([text(root(element).querySelector(".ring b")), text(root(element).querySelector(".ring span"))]).toEqual(["46 %", "tehty"]);
        expect(text(root(element).querySelector(".texts"))).toContain("Noin 38 min jäljellä");
        expect(text(root(element).querySelector(".texts"))).toContain("Akku 94 %, 32 min kulunut");
        // A number stays on the line of its unit, so a narrow card never wraps between them.
        const raw = root(element).querySelector(".texts")!.textContent ?? "";
        expect(raw).toContain("94 %");
        expect(raw).toContain("38 min");
        expect(raw).not.toMatch(/\d [%a-z]/);
    });

    it("continues an unfinished task with the integration's own button", async () => {
        const element = await card(mockHass({ "lawn_mower.matti": { state: "paused" } }));
        const fired = vi.fn();
        element.addEventListener("hass-action", (event) => fired((event as CustomEvent).detail));
        expect(text(buttons(element)[0])).toBe("Jatka tehtävää");
        buttons(element)[0].click();
        expect(fired).toHaveBeenCalledWith({
            config: {
                entity: "button.matti_continue",
                tap_action: { action: "perform-action", perform_action: "button.press", target: { entity_id: "button.matti_continue" } },
            },
            action: "tap",
        });
    });

    it("asks before cancelling a task", async () => {
        const element = await card(mockHass({ "lawn_mower.matti": { state: "paused" } }));
        const fired = vi.fn();
        element.addEventListener("hass-action", (event) => fired((event as CustomEvent).detail));
        buttons(element)[1].click();
        expect(fired.mock.calls[0][0].config.tap_action.confirmation).toEqual({ text: "Perutaanko keskeneräinen tehtävä?" });
    });

    it("tells when the mower last mowed, from its history", async () => {
        const state = mockHass();
        const end = (NOW - 26 * 3_600_000) / 1000;
        state.callWS = vi.fn().mockResolvedValue({
            "lawn_mower.matti": [
                { s: "mowing", lu: end - 3600 },
                { s: "returning", lu: end },
                { s: "docked", lu: end + 300 },
            ],
        }) as HomeAssistant["callWS"];
        const element = await card(state);
        await Promise.resolve();
        await element.updateComplete;
        const line = [...root(element).querySelectorAll<HTMLElement>(".fact span")].find((span) => text(span).startsWith("Leikkasi"));
        // Cut short on a narrow card, the line keeps its whole text as its tooltip.
        expect(line?.title).toBe("Leikkasi viimeksi eilen klo 13.00");
    });

    function history(state: HomeAssistant, rows: Array<{ s: string; lu: number }>): void {
        state.callWS = vi.fn().mockResolvedValue({ "lawn_mower.matti": rows }) as HomeAssistant["callWS"];
    }

    async function settled(element: MowerStatusCard): Promise<void> {
        await Promise.resolve();
        await element.updateComplete;
    }

    it("counts the mowing that just ended though the history doesn't have it yet", async () => {
        const state = mockHass({ "lawn_mower.matti": { state: "docked", last_changed: new Date(NOW - 2 * 3_600_000).toISOString() } });
        history(state, [{ s: "mowing", lu: (NOW - 3 * 3_600_000) / 1000 }]);
        const element = await card(state);
        await settled(element);
        expect(text(root(element).querySelector(".texts"))).toContain("Leikkasi viimeksi tänään klo 13.00");
    });

    it("says nothing of the last mowing when the mower has no history at all", async () => {
        const state = mockHass();
        state.callWS = vi.fn().mockResolvedValue({}) as HomeAssistant["callWS"];
        const element = await card(state);
        await settled(element);
        expect(text(root(element).querySelector(".texts"))).not.toContain("Leikkasi");
    });

    it("says nothing of a history without mowing that is too short to tell anything", async () => {
        const state = mockHass();
        history(state, [{ s: "docked", lu: (NOW - 1.5 * 86_400_000) / 1000 }]);
        const element = await card(state);
        await settled(element);
        expect(text(root(element).querySelector(".texts"))).not.toContain("Leikkasi");
    });

    it("tells how far back a history without mowing goes, not more", async () => {
        const state = mockHass();
        history(state, [{ s: "docked", lu: (NOW - 5.5 * 86_400_000) / 1000 }]);
        const element = await card(state);
        await settled(element);
        expect(text(root(element).querySelector(".texts"))).toContain("Leikkasi viimeksi yli 5 päivää sitten");
    });

    it("writes the time as the user's profile asks", async () => {
        const state = mockHass();
        state.locale = { language: "en", time_zone: "server", time_format: "24" };
        state.language = "en";
        history(state, [
            { s: "mowing", lu: (NOW - 27 * 3_600_000) / 1000 },
            { s: "docked", lu: (NOW - 26 * 3_600_000) / 1000 },
        ]);
        const element = await card(state);
        await settled(element);
        expect(text(root(element).querySelector(".texts"))).toContain("Last mowed yesterday at 13:00");
    });

    it("knows yesterday on the night the clocks go back", async () => {
        vi.setSystemTime(Date.parse("2026-10-25T21:30:00Z"));
        const state = mockHass({ "lawn_mower.matti": { last_changed: "2026-10-24T21:00:00Z" } });
        history(state, [
            { s: "mowing", lu: Date.parse("2026-10-24T19:00:00Z") / 1000 },
            { s: "docked", lu: Date.parse("2026-10-24T20:00:00Z") / 1000 },
        ]);
        const element = await card(state);
        await settled(element);
        expect(text(root(element).querySelector(".texts"))).toContain("Leikkasi viimeksi eilen klo 23.00");
    });

    it("dismisses an error the mower is past, in this browser, until a newer one comes", async () => {
        const element = await card(lowBattery("docked"));
        shownPills(element)[0].click();
        root(element).querySelector<HTMLButtonElement>(".tip .dismiss")!.click();
        await element.updateComplete;
        expect(shownPills(element)).toHaveLength(0);
        expect(root(element).querySelector<HTMLElement>(".tip")!.hidden).toBe(true);
        expect(localStorage.getItem("mower-status-card.dismissed.lawn_mower.matti")).toBe(String(NOW - 3_600_000));

        document.body.innerHTML = "";
        const again = await card(lowBattery("docked"));
        expect(shownPills(again)).toHaveLength(0);

        again.hass = lowBattery("docked", 5);
        await again.updateComplete;
        expect(tipOf(again, shownPills(again)[0])).toBe("Tänään klo 14.55. Akku on vähissä");
    });

    it("keeps a dismissal for the page when the browser refuses its storage", async () => {
        for (const method of ["getItem", "setItem"] as const) {
            vi.spyOn(Storage.prototype, method).mockImplementation(() => {
                throw new Error("refused");
            });
        }
        const element = await card(lowBattery("docked"));
        shownPills(element)[0].click();
        expect(text(root(element).querySelector(".tip .tip-text"))).toBe("Tänään klo 14.00. Akku on vähissä");
        root(element).querySelector<HTMLButtonElement>(".tip .dismiss")!.click();
        await element.updateComplete;
        expect(shownPills(element)).toHaveLength(0);
    });

    it("keeps a dismissal to the mower it was made for", async () => {
        localStorage.setItem("mower-status-card.dismissed.lawn_mower.otto", String(NOW));
        const element = await card(lowBattery("docked"));
        expect(tipOf(element, shownPills(element)[0])).toBe("Tänään klo 14.00. Akku on vähissä");
    });

    it("offers no dismissal while the mower is in its error state, as the error is still on", async () => {
        localStorage.setItem("mower-status-card.dismissed.lawn_mower.matti", String(NOW));
        const element = await card(lowBattery("error"));
        const pill = shownPills(element)[0];
        expect(text(pill)).toBe("Virhe");
        pill.click();
        expect(text(root(element).querySelector(".tip .tip-text"))).toBe("Tänään klo 14.00. Akku on vähissä");
        expect(root(element).querySelector(".tip .dismiss")).toBeNull();
    });

    it.each([
        { case: "started after the error", startedMinutesAgo: 30, shown: false },
        { case: "started before the error", startedMinutesAgo: 90, shown: true },
    ])("ends an error by mowing started since, not before: $case", async ({ startedMinutesAgo, shown }) => {
        const state = lowBattery("mowing");
        history(state, [
            { s: "docked", lu: (NOW - 3 * 3_600_000) / 1000 },
            { s: "mowing", lu: (NOW - startedMinutesAgo * 60_000) / 1000 },
        ]);
        const element = await card(state);
        await settled(element);
        expect(text(shownPills(element)[0])).toBe(shown ? "Virhe" : "");
    });

    it("doesn't call a mowing mower charging, though its charging sensor hasn't caught up", async () => {
        const element = await card(mockHass({ "lawn_mower.matti": { state: "mowing" } }));
        expect(text(root(element).querySelector(".state-pill"))).toBe("mowing");
        expect(buttons(element)[2].disabled).toBe(false);
    });

    it.each([
        [true, "1.00 ip."],
        [false, "klo 13.00"],
    ])("follows the browser's clock when the profile asks for the system's, with hour12 %s", async (hour12, shown) => {
        // The browser's own setting, whatever the machine running the tests uses.
        const resolved = Intl.DateTimeFormat.prototype.resolvedOptions;
        vi.spyOn(Intl.DateTimeFormat.prototype, "resolvedOptions").mockImplementation(function (this: Intl.DateTimeFormat) {
            return { ...resolved.call(this), hour12 };
        });
        const state = mockHass();
        state.locale = { language: "fi", time_zone: "server", time_format: "system" };
        history(state, [
            { s: "mowing", lu: (NOW - 27 * 3_600_000) / 1000 },
            { s: "docked", lu: (NOW - 26 * 3_600_000) / 1000 },
        ]);
        const element = await card(state);
        await settled(element);
        expect(text(root(element).querySelector(".texts"))).toContain(shown);
    });

    it("greys the dock button while the mower charges", async () => {
        const element = await card(mockHass({ "lawn_mower.matti": { state: "paused" } }));
        expect(buttons(element)[2].disabled).toBe(true);
    });

    it("shows the time elapsed on its own when there is no progress for the ring", async () => {
        const element = await card(
            mockHass({ "lawn_mower.matti": { state: "mowing" }, "sensor.matti_elapsed": { state: "32" }, "sensor.matti_progress": null }),
        );
        expect(text(root(element).querySelector(".texts"))).toContain("32 min kulunut");
    });

    it("falls back to Mammotion's model picture when its own picture doesn't load, and to the gauge after that", async () => {
        const model = "/hacsfiles/ha-mammotion-assets/dist/assets/dc_bg_main_car_yuka_mn.webp";
        vi.stubGlobal(
            "fetch",
            vi.fn(async (url: string) => ({ ok: url === model })),
        );
        const element = await card(mockHass(), { show_image: true, image: "/local/typo.png" });
        root(element).querySelector(".picture img")!.dispatchEvent(new Event("error"));
        await element.updateComplete;
        await new Promise((resolve) => setTimeout(resolve, 0));
        await element.updateComplete;
        expect(root(element).querySelector(".picture img")?.getAttribute("src")).toBe(model);

        // When the model picture fails too, the card keeps its gauge rather than trying the two in turn.
        root(element).querySelector(".picture img")!.dispatchEvent(new Event("error"));
        await element.updateComplete;
        await new Promise((resolve) => setTimeout(resolve, 0));
        await element.updateComplete;
        expect(root(element).querySelector(".picture img")).toBeNull();
        expect(root(element).querySelector(".ring")).not.toBeNull();
    });

    it("opens the mower from its picture and not its name, and leaves the distance out while mowing", async () => {
        const element = await card(mockHass({ "lawn_mower.matti": { state: "mowing" } }), { show_image: true, image: "/local/mower.png" });
        const opened = vi.fn();
        element.addEventListener("hass-action", (event) => opened((event as CustomEvent).detail));
        root(element).querySelector<HTMLElement>(".look-title")!.click();
        root(element).querySelector<HTMLButtonElement>(".picture")!.click();
        // With no tap_action Home Assistant opens the entity's more-info.
        const tap = { config: { entity: "lawn_mower.matti" }, action: "tap" };
        expect(opened.mock.calls).toEqual([[tap]]);
        expect(text(root(element).querySelector(".look-title"))).toBe("Matti");
        expect(text(root(element).querySelector(".texts"))).not.toContain("yhteensä");
    });

    it("runs the card's own action for a hold on a line's state, and gives no button when none of them does anything", async () => {
        const toggle = { action: "toggle" };
        const element = await card(mockHass(), { hold_action: toggle, layout: "line" });
        const acted = vi.fn();
        vi.useFakeTimers({ now: NOW, toFake: ["Date", "setTimeout", "clearTimeout"] });
        element.addEventListener("hass-action", (event) => acted((event as CustomEvent).detail));
        const name = root(element).querySelector<HTMLButtonElement>("button.name")!;
        name.dispatchEvent(new PointerEvent("pointerdown", { button: 0 }));
        vi.advanceTimersByTime(600);
        name.dispatchEvent(new PointerEvent("pointerup"));
        name.click();
        expect(acted.mock.calls).toEqual([[{ config: { entity: "lawn_mower.matti", hold_action: toggle }, action: "hold" }]]);
        const none = { tap_action: { action: "none" } };
        const line = await card(mockHass(), { ...none, layout: "line" });
        expect(root(line).querySelector(".name")).not.toBeNull();
        expect(root(line).querySelector("button.name")).toBeNull();
        const full = await card(mockHass(), { ...none, show_image: true, image: "/local/mower.png" });
        expect(root(full).querySelector(".picture")).not.toBeNull();
        expect(root(full).querySelector("button.picture")).toBeNull();
    });

    it("draws the mower's own icon, one of the user's, or none, in the state's colour unless told not to", async () => {
        const state = mockHass({ "lawn_mower.matti": { state: "mowing" } });
        const disc = async (config: Partial<MowerStatusCardConfig>) => root(await card(state, config)).querySelector(".look-disc");
        for (const layout of ["full", "line"] as const) {
            const own = await disc({ layout });
            expect((own!.querySelector("ha-state-icon") as unknown as { stateObj: unknown }).stateObj).toBe(
                state.states["lawn_mower.matti"],
            );
            expect(own!.classList.contains("success")).toBe(true);
            const custom = await disc({ layout, icon: "mdi:grass", icon_color: false });
            expect(custom!.querySelector("ha-icon")!.getAttribute("icon")).toBe("mdi:grass");
            expect(custom!.classList.contains("success")).toBe(false);
            expect(await disc({ layout, icon_mode: "custom" })).toBeNull();
        }
    });

    it("shows the state in place of a name of only spaces", async () => {
        const element = await card(mockHass({ "lawn_mower.matti": { state: "error" }, "binary_sensor.matti_charging": { state: "off" } }), {
            name: " ",
        });
        expect(text(root(element).querySelector(".look-title"))).toBe("Virhe");
        expect(root(element).querySelector(".state-pill")).toBeNull();
    });

    it("keeps the device's name in a line's tooltip when the name is only spaces", async () => {
        const element = await card(mockHass({ "lawn_mower.matti": { state: "mowing" } }), { name: " ", layout: "line" });
        expect(root(element).querySelector(".look-line-main")!.getAttribute("title")).toMatch(/^Matti: /);
    });

    it("uses the picture layout when given a picture of its own", async () => {
        const element = await card(mockHass(), { show_image: true, image: "/local/mower.png" });
        expect(root(element).querySelector(".picture img")?.getAttribute("src")).toBe("/local/mower.png");
        expect(root(element).querySelector(".ring")).toBeNull();
        expect(text(root(element).querySelector(".look-title"))).toBe("Matti");
        expect(text(root(element).querySelector(".texts"))).toContain("123 km yhteensä");
    });

    it("names idle in the card's own word where Home Assistant has none", async () => {
        const state = mockHass({ "lawn_mower.matti": { state: "idle" }, "binary_sensor.matti_charging": { state: "off" } });
        state.formatEntityState = (entity) => (entity.state === "idle" ? "Idle" : entity.state);
        const element = await card(state);
        expect(text(root(element).querySelector(".state-pill"))).toBe("Valmiustilassa");
    });

    it("names returning and error in the card's own words where Home Assistant has none", async () => {
        for (const [mowerState, expected] of [
            ["returning", "Palaa telakkaan"],
            ["error", "Virhe"],
        ]) {
            const state = mockHass({ "lawn_mower.matti": { state: mowerState }, "binary_sensor.matti_charging": { state: "off" } });
            // Home Assistant's Finnish falls back to English for these.
            state.localize = (key) =>
                key.endsWith(`.state.${mowerState}`) ? mowerState.charAt(0).toUpperCase() + mowerState.slice(1) : "";
            const element = await card(state);
            expect(text(root(element).querySelector(".state-pill"))).toBe(expected);
            element.remove();
        }
    });

    it("names idle in Home Assistant's word in a language the card has no file for", async () => {
        const state = mockHass({ "lawn_mower.matti": { state: "idle" }, "binary_sensor.matti_charging": { state: "off" } });
        state.language = "de";
        state.locale = { ...state.locale!, language: "de" };
        state.localize = (key) => (key === "component.lawn_mower.entity_component._.state.idle" ? "Untätig" : "");
        const element = await card(state);
        expect(text(root(element).querySelector(".state-pill"))).toBe("Untätig");
    });

    it("speaks of mowing, not of tasks, for a mower without a continue button", async () => {
        const docked = await card(mockHass({ "button.matti_continue": null }));
        expect(text(buttons(docked)[0])).toBe("Aloita leikkuu");
        const paused = await card(mockHass({ "button.matti_continue": null, "lawn_mower.matti": { state: "paused" } }));
        const fired = vi.fn();
        paused.addEventListener("hass-action", (event) => fired((event as CustomEvent).detail));
        expect(text(buttons(paused)[0])).toBe("Jatka leikkuuta");
        buttons(paused)[0].click();
        expect(fired.mock.calls[0][0].config.tap_action.perform_action).toBe("lawn_mower.start_mowing");
    });

    it("docks from the main button while mowing when the mower can't pause", async () => {
        const element = await card(mockHass({ "lawn_mower.matti": { state: "mowing", attributes: { supported_features: 1 + 4 } } }));
        expect(text(buttons(element)[0])).toBe("Telakkaan");
        // The dock icon would only repeat it.
        expect(buttons(element)).toHaveLength(2);
    });

    it("leaves out the cancel button when the mower has no such button and can't stop", async () => {
        const element = await card(
            mockHass({ "button.matti_cancel": null, "lawn_mower.matti": { attributes: { supported_features: 7 } } }),
        );
        expect(buttons(element)).toHaveLength(2);
    });

    it("leaves out the cancel button, and the stop in its place, when show_cancel is false", async () => {
        const paused = { "lawn_mower.matti": { state: "paused" } };
        const withCancel = await card(mockHass(paused), { show_cancel: false });
        expect(buttons(withCancel).map((button) => button.title || text(button))).toEqual(["Jatka tehtävää", "Telakkaan"]);
        const withStop = await card(mockHass({ ...paused, "button.matti_cancel": null }), { show_cancel: false });
        expect(buttons(withStop).map((button) => button.title || text(button))).toEqual(["Jatka tehtävää", "Telakkaan"]);
    });

    it("falls back to the formatted state where neither the card nor Home Assistant has a word for it", async () => {
        const state = mockHass({ "lawn_mower.matti": { state: "idle" }, "binary_sensor.matti_charging": { state: "off" } });
        state.locale = { language: "de", time_zone: "server" };
        state.language = "de";
        state.formatEntityState = (entity) => (entity.state === "idle" ? "Untätig" : entity.state);
        const element = await card(state);
        expect(text(root(element).querySelector(".state-pill"))).toBe("Untätig");
    });

    it("names the state anew when Home Assistant's translations arrive after the card has drawn itself", async () => {
        const state = mockHass({ "lawn_mower.matti": { state: "idle" }, "binary_sensor.matti_charging": { state: "off" } });
        state.locale = { language: "de", time_zone: "server" };
        state.language = "de";
        state.formatEntityState = (entity) => entity.state;
        const element = await card(state);
        expect(text(root(element).querySelector(".state-pill"))).toBe("idle");

        element.hass = { ...state, localize: (key) => (key === "component.lawn_mower.entity_component._.state.idle" ? "Untätig" : "") };
        await element.updateComplete;
        expect(text(root(element).querySelector(".state-pill"))).toBe("Untätig");
    });

    it("formats a value anew when Home Assistant replaces its formatter, as it does when the entity registry changes", async () => {
        const state = mockHass({ "sensor.matti_mileage": { state: "168.3" } });
        state.formatEntityState = (entity) => `${entity.state} km`;
        const element = await card(state);
        expect(text(root(element).querySelector(".texts"))).toContain("168.3 km");

        element.hass = { ...state, formatEntityState: (entity) => `${Math.round(Number(entity.state))} km` };
        await element.updateComplete;
        expect(text(root(element).querySelector(".texts"))).toContain("168 km");
    });

    it("stops through Home Assistant, asking first, a mower that can stop but has no cancel button", async () => {
        const element = await card(mockHass({ "button.matti_cancel": null, "lawn_mower.matti": { state: "paused" } }));
        const fired = vi.fn();
        element.addEventListener("hass-action", (event) => fired((event as CustomEvent).detail));
        expect(buttons(element)[1].title).toBe("Pysäytä");
        buttons(element)[1].click();
        expect(fired.mock.calls[0][0].config.tap_action).toEqual({
            action: "perform-action",
            perform_action: "lawn_mower.stop",
            target: { entity_id: "lawn_mower.matti" },
            confirmation: { text: "Pysäytetäänkö ruohonleikkuri?" },
        });
    });
});
