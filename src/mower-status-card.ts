/**
 * A dashboard card for a robotic lawn mower: its state, battery and the task under way, what is wrong with it as pills
 * or marks that open a popup, and its buttons. The full layout shows a picture of the mower when there is one and a
 * gauge otherwise, the compact one leaves both out, and the line is a single row.
 *
 * The card finds the mower's companion entities on its own device (src/slots.ts). What it makes of them, such as which
 * button leads and what counts as a problem, is in src/mower.ts. Its height follows from its layout alone, not from its
 * width or from what the mower is doing, so a problem coming or going never moves the cards under it.
 */
import { LitElement, css, html, nothing, render } from "lit";
import type { CSSResultGroup, PropertyValues, TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";

import { GestureDetector, hasGestures } from "./actions";
import type { Gesture } from "./actions";
import {
    CARD_VERSION,
    DEFAULT_ICON,
    FEATURE_DOCK,
    FEATURE_PAUSE,
    FEATURE_START_MOWING,
    FEATURE_STOP,
    HISTORY_DAYS,
    MAMMOTION_ASSETS,
    TICK_MS,
} from "./const";
import "./editor";
import { marksThatFit, pillsAndMarks } from "./fit";
import type { HassEntity, HomeAssistant } from "./hass";
import { browserLanguage, translate, translateOwn } from "./localize/localize";
import { lineRest, lookHeader, lookLine, lookMessage, measureLine, problem } from "./look";
import type { LineFit, LinePart } from "./look";
import { hasTask, lastMowingEnd, lastMowingStart, mainAction, mammotionPictures, minutesOf, notices, numberOf } from "./mower";
import type { MainAction } from "./mower";
import { activityOf, domain, missingEntities, platformOf, presetOf, resolveSlots } from "./slots";
import type { Preset } from "./slots";
import { ICON_MODES, LAYOUTS, iconModeOf, removedOptions } from "./types";
import type { Layout, MowerStatusCardConfig, Notice, Slot } from "./types";

console.info(
    `%c  MOWER-STATUS-CARD \n%c  ${CARD_VERSION}    `,
    "color: orange; font-weight: bold; background: black",
    "color: white; font-weight: bold; background: dimgray",
);

interface CardRegistration {
    type: string;
    name: string;
    description: string;
    documentationURL?: string;
    preview?: boolean;
}

const registry = window as unknown as { customCards?: CardRegistration[] };
registry.customCards = registry.customCards ?? [];
registry.customCards.push({
    type: "mower-status-card",
    name: translate(browserLanguage(), "common.name"),
    description: translate(browserLanguage(), "common.description"),
    documentationURL: "https://github.com/jesmak/mower-status-card",
    preview: true,
});

/**
 * Whether a picture answers, asked once per address for every card on the page. Only a picture that answered is
 * remembered, so one missing now, such as while Home Assistant restarts, is asked again at the card's next search.
 */
const pictureChecks = new Map<string, Promise<boolean>>();

function pictureExists(url: string): Promise<boolean> {
    if (!pictureChecks.has(url)) {
        const check = fetch(url, { method: "HEAD" }).then(
            (response) => response.ok,
            () => false,
        );
        pictureChecks.set(url, check);
        void check.then((found) => {
            if (!found) {
                pictureChecks.delete(url);
            }
        });
    }
    return pictureChecks.get(url)!;
}

/** The time of the error the user dismissed for a mower, kept in this browser only. Null when storage is refused. */
function storedDismissal(entityId: string): number | null {
    try {
        const stored = Number(localStorage.getItem(`mower-status-card.dismissed.${entityId}`));
        return stored > 0 ? stored : null;
    } catch {
        return null;
    }
}

interface Action {
    action: "perform-action";
    perform_action: string;
    target: { entity_id: string };
    confirmation?: { text: string };
}

/**
 * A number kept on the same line as its unit, "94 %" and "1 h 15 min", with a no-break space after each digit that is
 * followed by a space, as Home Assistant's formatted states and the translated durations have a plain one there.
 */
function withUnit(text: string): string {
    return text.replace(/(\d) (?=\S)/g, "$1\u00a0");
}

const dateFormats = new Map<string, Intl.DateTimeFormat>();

/** A date formatter for a language and options, made once and kept, as making one costs far more than using it. */
function dateFormat(language: string | undefined, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
    const key = `${language} ${JSON.stringify(options)}`;
    let format = dateFormats.get(key);
    if (!format) {
        format = new Intl.DateTimeFormat(language, options);
        dateFormats.set(key, format);
    }
    return format;
}

const percentFormats = new Map<string, Intl.NumberFormat>();

function percentFormat(language: string): Intl.NumberFormat {
    let format = percentFormats.get(language);
    if (!format) {
        format = new Intl.NumberFormat(language, { style: "percent", maximumFractionDigits: 0 });
        percentFormats.set(language, format);
    }
    return format;
}

/** The rows each layout takes in a sections view, from the narrowest width it is made for to the widest. */
const ROWS: Record<Layout, number> = { full: 4, compact: 3, line: 1 };

/**
 * Every layout's least width in a sections view's columns. The full and compact ones need the room for their buttons, and on
 * a narrower line a mower with a problem has none left for its state.
 */
const MIN_COLUMNS = 9;

/** A sections view's row and the gap between two, in pixels. */
const ROW_PX = 56;
const ROW_GAP_PX = 8;

/** The height of that many rows in pixels, the gaps between them included. */
function heightOf(rows: number): number {
    return rows * (ROW_PX + ROW_GAP_PX) - ROW_GAP_PX;
}

/** Under this card width the padding is 12 px, as on every card, and the ring and the picture are smaller. */
const NARROW_PX = 400;

/** The full layout's pills: one line of them always kept, 6 px apart. */
const PILL_GAP_PX = 6;

/** A problem's mark, and the gap between two, as the styles draw them. */
const MARK_PX = 24;
const MARK_GAP_PX = 4;

/** The most marks a line shows before anything else of it has to go. */
const LINE_MARKS = 3;

/**
 * What a line gives up, one step at a time, while its main text is cut short: its marks down to the one that stands for
 * them all, then the dock button, then cancel or stop. Only then is the text cut.
 */
const LINE_STEPS = 3;
/** The step at which the line leaves out the dock button, and the one at which it leaves out cancel or stop. */
const DOCK_STEP = 2;
const STOP_STEP = 3;

/**
 * The room a step the line gave up needs beyond its own width before it comes back. Without it, a step that came back
 * would cut the main text and go again, on and off.
 */
const LINE_ROOM_PX = 24;

/** How far the popup keeps from its part and from the card's sides. */
const TIP_GAP_PX = 6;

/** Room for a measure read in fractions of a pixel, smaller than the 1/64 px a browser lays out in. */
const SLACK_PX = 0.01;

/** A part that opens a popup with the problems it stands for. */
type Tipped = HTMLElement & { mowerTip?: Notice[] };

@customElement("mower-status-card")
export class MowerStatusCard extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    @property({ attribute: false }) public layout?: string;
    @state() private config?: MowerStatusCardConfig;
    @state() private picture: string | null = null;
    /** The addresses, without their tokens, of pictures of the mower's own that turned out transparent and get a frame. */
    @state() private framedPictures = new Set<string>();
    /** The addresses of pictures that didn't load, without their tokens. */
    private failedPictures = new Set<string>();
    /**
     * The end of the last mowing, or when the history read begins when there was no mowing in it. Undefined before the
     * history has been read, and when there is none, such as for a mower the recorder leaves out.
     */
    @state() private lastMowed?: { end: number } | { since: number };
    /** When the last mowing in the history started, which ends any error from before it. */
    @state() private lastStart: number | null = null;
    /** Dismissed errors by mower, for a browser that refuses to store them, such as in a private window. */
    @state() private dismissals = new Map<string, number>();
    /** Whether the card is narrower than `NARROW_PX`, as last measured. */
    @state() private narrow = false;
    /** How many of the full layout's pills keep their words, and how many marks stand for the rest, as last measured. */
    @state() private pillFit = { words: Infinity, marks: 0 };
    /** How many marks the compact layout draws, as last measured. */
    @state() private marksKept = Infinity;
    /** The card's width and the compact status text that `marksKept` was measured for. */
    private marksFor = "";
    /** How the line's rest fits, as `measureLine()` measured it. */
    @state() private lineFit: LineFit = { rest: "words", label: true };
    /** How many of `LINE_STEPS` the line has given up, and the width each one freed. */
    @state() private lineSteps = 0;
    private lineFreed: number[] = [];
    private slots: Partial<Record<Slot, string>> = {};
    /** What the mower is doing, in Home Assistant's lawn_mower states, whatever words its integration uses. */
    private activity = "";
    private preset?: Preset;
    private notices: Notice[] = [];
    private pictureKey?: string;
    private historyKey?: string;
    private ticker?: ReturnType<typeof setInterval>;
    private frame?: number;
    /** What the popup is open for, and whether a click pinned it, so leaving with the pointer doesn't close it. */
    private tipFor?: Tipped;
    private tipPinned = false;
    /** A tap, a hold or a double tap on the mower's name or picture. */
    private readonly gestures = new GestureDetector(
        () => this.config,
        (gesture) => this.act(gesture),
    );
    private readonly resizes = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(() => this.measureSoon());
    /** The ha-card the observer follows. The host is inline, so its own box never changes size for an observer. */
    private observed?: Element;

    public static getConfigElement(): HTMLElement {
        return document.createElement("mower-status-card-editor");
    }

    /** Offers the first lawn mower there is when the card is added from the picker. */
    public static getStubConfig(hass?: HomeAssistant): Record<string, unknown> {
        return { entity: Object.keys(hass?.states ?? {}).find((id) => domain(id) === "lawn_mower") ?? "" };
    }

    public setConfig(config: MowerStatusCardConfig): void {
        const language = browserLanguage();
        // An empty entity is the picker's stub when there is no lawn mower yet, and the card says so.
        if (!config || typeof config.entity !== "string" || (config.entity !== "" && domain(config.entity) !== "lawn_mower")) {
            throw new Error(translate(language, "common.invalid_configuration"));
        }
        const removed = removedOptions(config);
        if (removed.length) {
            throw new Error(translate(language, "common.removed_options").replace("{options}", removed.join(", ")));
        }
        if (config.layout != null && !LAYOUTS.includes(config.layout)) {
            throw new Error(translate(language, "common.invalid_layout"));
        }
        if (config.icon_mode != null && !ICON_MODES.includes(config.icon_mode)) {
            throw new Error(translate(language, "common.invalid_icon_mode"));
        }
        if (config.icon_color != null && typeof config.icon_color !== "boolean") {
            throw new Error(translate(language, "common.invalid_icon_color"));
        }
        // YAML reads a name such as 2026 as a number.
        this.config = { ...config, name: config.name == null ? undefined : String(config.name) };
    }

    public getCardSize(): number {
        return ROWS[this.kind()];
    }

    /** The rows are the card's only height, so the layout tab can't change them, and each layout has its least width. */
    public getGridOptions(): Record<string, number> {
        const kind = this.kind();
        const rows = ROWS[kind];
        return { columns: 12, min_columns: MIN_COLUMNS, max_columns: 12, rows, min_rows: rows, max_rows: rows };
    }

    /** "Yesterday" and a day-old error age on their own, so the card redraws itself while it is on the page. */
    public connectedCallback(): void {
        super.connectedCallback();
        this.requestUpdate();
        this.ticker = setInterval(() => this.requestUpdate(), TICK_MS);
    }

    public disconnectedCallback(): void {
        super.disconnectedCallback();
        clearInterval(this.ticker);
        this.resizes?.disconnect();
        this.observed = undefined;
        this.gestures.dispose();
        this.hideTip();
        cancelAnimationFrame(this.frame ?? 0);
    }

    protected shouldUpdate(changed: PropertyValues): boolean {
        const previous = changed.get("hass") as HomeAssistant | undefined;
        // A card moved to another place starts following its size again at its next render.
        if (!this.config || !this.observed || !changed.has("hass") || !previous || changed.size > 1) {
            return true;
        }
        // Home Assistant hands the card every state change in the house; only the mower's own entities matter, and the
        // user's language, time format and time zone, the device's name, and Home Assistant's translations, which arrive
        // after the card has first drawn itself.
        if (
            previous.entities !== this.hass?.entities ||
            previous.devices !== this.hass?.devices ||
            previous.locale !== this.hass?.locale ||
            previous.config !== this.hass?.config ||
            previous.language !== this.hass?.language ||
            previous.localize !== this.hass?.localize ||
            previous.formatEntityState !== this.hass?.formatEntityState
        ) {
            return true;
        }
        return [this.config.entity, ...Object.values(this.slots)].some((id) => previous.states[id] !== this.hass?.states[id]);
    }

    protected willUpdate(changed: PropertyValues): void {
        // A layout of its own measures anew from all it can show.
        if (changed.has("config")) {
            this.pillFit = { words: Infinity, marks: 0 };
            this.marksKept = Infinity;
            this.lineSteps = 0;
            this.lineFreed = [];
        }
        if (!this.hass || !this.config) {
            return;
        }
        this.slots = resolveSlots(this.hass, this.config);
        const mower = this.hass.states[this.config.entity];
        this.preset = presetOf(this.hass, this.config.entity);
        this.activity = activityOf(this.preset, mower?.state ?? "");
        const found = notices({
            states: this.slotStates(),
            mowerState: this.activity,
            // An integration's own word for an error, or an older Sunseeker's error text in place of its state.
            stateError: mower && this.activity === "error" && mower.state !== "error" ? this.hass.formatEntityState(mower) : undefined,
            now: Date.now(),
            language: this.language(),
            bladeWarningHours: this.config.blade_warning_hours,
            format: (entity) => this.hass!.formatEntityState(entity),
            lastStart: this.lastStart,
            missing: missingEntities(this.hass, this.config),
            // Another card of the same mower on the page may have dismissed a newer error since.
            dismissed: Math.max(storedDismissal(this.config.entity) ?? 0, this.dismissals.get(this.config.entity) ?? 0) || null,
        });
        // Other problems are measured anew, as theirs are other widths.
        if (found.map((notice) => notice.id).join() !== this.notices.map((notice) => notice.id).join()) {
            this.pillFit = { words: Infinity, marks: 0 };
            this.marksKept = Infinity;
            this.lineSteps = 0;
            this.lineFreed = [];
        }
        this.notices = found;
        this.findPicture(mower);
        this.readHistory(mower);
    }

    protected updated(): void {
        // An update already queued still runs after the card has left the page, and must not start watching again.
        if (!this.isConnected) return;
        const card = this.renderRoot.querySelector("ha-card") ?? undefined;
        if (card !== this.observed) {
            if (this.observed) this.resizes?.unobserve(this.observed);
            if (card) this.resizes?.observe(card);
            this.observed = card;
        }
        // The problems a popup is open for may have changed, or gone with the part it was open for.
        if (this.tipFor) {
            if (this.tipFor.isConnected && this.tipFor.mowerTip?.length) {
                this.showTip(this.tipFor, this.tipPinned);
            } else {
                this.hideTip();
            }
        }
        this.measureSoon();
    }

    private kind(): Layout {
        return this.config?.layout ?? "full";
    }

    private measureSoon(): void {
        cancelAnimationFrame(this.frame ?? 0);
        this.frame = requestAnimationFrame(() => this.measure());
    }

    /**
     * Measures what depends on the card's width, a step at a time: a change is drawn and measured again on the next
     * render, so each measure sees the layout the one before it gave.
     */
    private measure(): void {
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        if (!card?.offsetWidth) return;
        const narrow = card.offsetWidth < NARROW_PX;
        if (narrow !== this.narrow) {
            this.narrow = narrow;
            return;
        }
        const kind = this.kind();
        if (kind === "full") {
            // The same fit in a new object would draw the card again, and measure it again, on every frame.
            const fit = this.measurePills(card);
            if (fit.words !== this.pillFit.words || fit.marks !== this.pillFit.marks) this.pillFit = fit;
        } else if (kind === "compact") {
            // Kept marks squeeze the text, so a wider card or a shorter text is measured again from all of them.
            const status = `${card.offsetWidth} ${card.querySelector(".status-text")?.textContent ?? ""}`;
            if (status !== this.marksFor && this.marksKept !== Infinity) {
                this.marksFor = "";
                this.marksKept = Infinity;
                return;
            }
            this.marksFor = status;
            this.marksKept = this.measureMarks(card);
        } else {
            this.measureLineSteps(card);
        }
    }

    /**
     * How many pills keep their words on the line, and how many marks stand for the rest, from every pill's width as it is
     * laid out, out of sight past the ones in words.
     */
    private measurePills(card: HTMLElement): { words: number; marks: number } {
        const box = card.querySelector<HTMLElement>(".pills");
        const pills = [...(box?.querySelectorAll<HTMLElement>(".pill") ?? [])];
        if (!box || !pills.length) return { words: Infinity, marks: 0 };
        const fit = pillsAndMarks(
            pills.map((pill) => pill.offsetWidth),
            box.clientWidth,
            PILL_GAP_PX,
            MARK_PX,
            MARK_GAP_PX,
        );
        return fit.words >= pills.length ? { words: Infinity, marks: 0 } : fit;
    }

    /** How many marks the compact line has room for once its text is whole, at least the one that stands for them all. */
    private measureMarks(card: HTMLElement): number {
        const line = card.querySelector<HTMLElement>(".status");
        const text = line?.querySelector<HTMLElement>(".status-text");
        if (!line || !text || !this.notices.length) return Infinity;
        const gap = parseFloat(getComputedStyle(line).columnGap) || 0;
        return marksThatFit(this.notices.length, line.clientWidth - text.scrollWidth - gap, MARK_PX, MARK_GAP_PX);
    }

    /**
     * The line's rest goes to icons and then out as `measureLine()` decides. While the main text is still cut, the line
     * gives up a step, remembering the width it freed, and takes the step back once the room beside the main text is that
     * wide and `LINE_ROOM_PX` more. The rest takes whatever the main text leaves, so its width is that room.
     */
    private measureLineSteps(card: HTMLElement): void {
        const fit = measureLine(card, this.lineFit);
        if (fit.rest !== this.lineFit.rest || fit.label !== this.lineFit.label) {
            this.lineFit = fit;
            return;
        }
        const main = card.querySelector<HTMLElement>(".look-line-main");
        const rest = card.querySelector<HTMLElement>(".look-line-rest");
        if (!main || !rest) return;
        if (main.scrollWidth > main.clientWidth + SLACK_PX) {
            if (this.lineSteps < LINE_STEPS) {
                this.lineFreed = [...this.lineFreed.slice(0, this.lineSteps), this.nextStepWidth(card)];
                this.lineSteps += 1;
            }
        } else if (this.lineSteps > 0 && rest.clientWidth >= this.lineFreed[this.lineSteps - 1] + LINE_ROOM_PX) {
            this.lineSteps -= 1;
        }
    }

    /** What the line's next step frees: the marks but one, the dock button or the stop button, each with its gap. */
    private nextStepWidth(card: HTMLElement): number {
        const marks = card.querySelectorAll<HTMLElement>(".marks .mark");
        const gap = (selector: string) => {
            const part = card.querySelector<HTMLElement>(selector);
            return part ? part.offsetWidth + parseFloat(getComputedStyle(part.parentElement!).columnGap || "0") : 0;
        };
        if (this.lineSteps === 0) return Math.max(0, marks.length - 1) * (MARK_PX + MARK_GAP_PX);
        return gap(this.lineSteps === 1 ? ".line-buttons .dock" : ".line-buttons .stop");
    }

    protected render(): TemplateResult | typeof nothing {
        if (!this.hass || !this.config) {
            return nothing;
        }
        const kind = this.kind();
        const mower = this.hass.states[this.config.entity];
        const handlers = {
            pointerover: this.onTipOver,
            pointerout: this.onTipOut,
            focusin: this.onTipFocus,
            focusout: this.onTipBlur,
        };
        if (!mower) return this.noMower(kind);
        const classes = [
            kind,
            this.narrow ? "narrow" : "",
            this.activity === "unavailable" ? "unavailable" : "",
            kind === "line" ? `look-line look-fit-${this.lineFit.rest}` : "",
        ].join(" ");
        return html`
            <ha-card
                class=${classes}
                style="height: ${heightOf(ROWS[kind])}px"
                lang=${this.language()}
                @pointerover=${handlers.pointerover}
                @pointerout=${handlers.pointerout}
                @focusin=${handlers.focusin}
                @focusout=${handlers.focusout}
                @click=${this.tipClick}
            >
                ${kind === "line" ? this.lineLayout(mower) : kind === "compact" ? this.compactLayout(mower) : this.fullLayout(mower)}
                <div class="tip" role="tooltip" hidden></div>
            </ha-card>
        `;
    }

    /** The card without a mower to show: none chosen yet, or the one chosen is missing. It keeps the layout's rows. */
    private noMower(kind: Layout): TemplateResult {
        const { entity, name } = this.config!;
        const beside = kind === "line";
        const trouble = entity
            ? problem("missing", this.text("common.no_entity"), { ids: [entity], beside })
            : problem("setup", this.text("common.no_mower"), { beside });
        const style = `height: ${heightOf(ROWS[kind])}px`;
        if (beside) return html`<ha-card class="line look-line" style=${style}>${trouble}</ha-card>`;
        const title = name?.trim() ?? "";
        const disc = this.disc();
        return html`<ha-card class=${this.narrow ? "narrow" : ""} style=${style}>
            ${
                title || disc !== nothing
                    ? html`<div class="look-header">
                          ${disc}
                          <div class="look-title" title=${title || nothing}>${title}</div>
                      </div>`
                    : nothing
            }
            ${trouble}
        </ha-card>`;
    }

    /** The mower's icon, or the user's own, in the state's colour unless the user has turned it off. */
    private disc(mower?: HassEntity): TemplateResult | typeof nothing {
        const { icon, icon_color: color } = this.config!;
        const custom = iconModeOf(this.config!) === "custom";
        if (custom && !icon) return nothing;
        const picture =
            custom || !mower
                ? html`<ha-icon icon=${custom ? icon! : DEFAULT_ICON}></ha-icon>`
                : html`<ha-state-icon .hass=${this.hass} .stateObj=${mower}></ha-state-icon>`;
        return html`<span class="look-disc ${color === false ? "" : this.stateTone()}">${picture}</span>`;
    }

    /** The disc, the mower's name, and its state as a pill. With the name hidden, the state is in its place. */
    private header(mower: HassEntity): TemplateResult {
        const state = this.stateText(mower);
        const nameless = !!this.config!.name && !this.config!.name.trim();
        const title = nameless ? state : this.name();
        return html`<div class="look-header">
            ${this.disc(mower)}
            <div class="look-title name" title=${title || nothing}>${title}</div>
            ${nameless ? nothing : html`<span class="state-pill ${this.stateTone()}">${state}</span>`}
        </div>`;
    }

    /** A part that stands for the mower and takes the card's actions, or only shows itself when none of them does anything. */
    private opener(classes: string, label: string, content: TemplateResult): TemplateResult {
        if (!hasGestures(this.config!)) return html`<div class=${classes} title=${label || nothing}>${content}</div>`;
        return html`<button
            class="${classes} acts"
            title=${label || nothing}
            @pointerdown=${(event: PointerEvent) => this.gestures.pointerDown(event)}
            @pointerup=${this.released}
            @pointercancel=${this.released}
            @pointerleave=${this.released}
            @click=${() => this.gestures.click()}
        >
            ${content}
        </button>`;
    }

    private readonly released = (): void => this.gestures.pointerUp();

    private act(action: Gesture): void {
        const { entity, tap_action, hold_action, double_tap_action } = this.config!;
        const config = { entity, tap_action, hold_action, double_tap_action };
        this.dispatchEvent(new CustomEvent("hass-action", { detail: { config, action }, bubbles: true, composed: true }));
    }

    /** Mowing in the success colour and an error in the error colour, anything else neutral. */
    private stateTone(): string {
        return this.activity === "mowing" ? "success" : this.activity === "error" ? "error" : "";
    }

    /** The header, the ring or the picture with the lines beside it, a line of pills, and the buttons. */
    private fullLayout(mower: HassEntity): TemplateResult {
        return html`
            <i class="edge"></i>
            ${this.header(mower)}
            <i class="gap"></i>
            ${this.picture ? this.pictureTop() : this.gaugeTop()}
            <i class="gap"></i>
            ${this.pills()}
            <i class="gap"></i>
            ${this.buttons(mower, false)}
            <i class="edge"></i>
        `;
    }

    /** The header, the status on one line with the problems as marks, the progress bar's room, and the buttons. */
    private compactLayout(mower: HassEntity): TemplateResult {
        const progress = hasTask(this.activity) ? numberOf(this.slotState("progress")) : null;
        return html`
            <i class="edge"></i>
            ${this.header(mower)}
            <i class="gap"></i>
            <div class="status">${this.compactStatus(progress)} ${this.marks(this.marksKept)}</div>
            <i class="gap small"></i>
            <div class="bar-room">${progress !== null ? this.bar(progress) : nothing}</div>
            <i class="gap"></i>
            ${this.buttons(mower, false)}
            <i class="edge"></i>
        `;
    }

    /** The compact status: the task's progress, or the battery between tasks, first, then the rest in a quieter colour. */
    private compactStatus(progress: number | null): TemplateResult {
        const battery = this.hasValue("battery") ? this.text("common.battery_value", { battery: this.format("battery") }) : null;
        let lead: string | null;
        let rest: Array<string | null>;
        if (progress !== null) {
            const left = this.activity === "mowing" ? this.duration(minutesOf(this.slotState("time_left"))) : null;
            lead = this.text("common.progress_done", { progress: this.percent(progress) });
            rest = [left ? this.text("common.time_left", { time: left }) : null, battery];
        } else {
            lead = battery;
            rest = [hasTask(this.activity) ? null : this.lastMowedText()];
        }
        const parts = rest.filter((part): part is string => !!part);
        const title = [lead, ...parts].filter(Boolean).join(" · ");
        return html`<span class="status-text" title=${title}
            >${lead ? html`<b>${lead}</b>` : nothing}${parts.map(
                (part, index) => html`<span class="quiet">${lead || index ? " · " : ""}${part}</span>`,
            )}</span
        >`;
    }

    /** One row: the disc, the state and the progress, the battery, the problems as marks, and the buttons as icons. */
    private lineLayout(mower: HassEntity): TemplateResult {
        const progress = hasTask(this.activity) ? numberOf(this.slotState("progress")) : null;
        const main = progress !== null ? `${this.stateText(mower)} · ${this.percent(progress)}` : this.stateText(mower);
        const parts: LinePart[] = this.hasValue("battery")
            ? [
                  {
                      long: this.text("common.battery_value", { battery: this.format("battery") }),
                      short: this.format("battery"),
                      icon: this.batteryIcon(),
                  },
              ]
            : [];
        return html`
            ${this.disc(mower)} ${this.opener("look-line-main name", `${this.name()}: ${main}`, html`${main}`)}
            ${lineRest(parts, this.lineFit)} ${this.marks(this.lineSteps ? 1 : LINE_MARKS)} ${this.buttons(mower, true)}
        `;
    }

    /** Without a picture: a ring with the one number that matters now, and the lines beside it. */
    private gaugeTop(): TemplateResult {
        const task = hasTask(this.activity);
        const progress = task ? numberOf(this.slotState("progress")) : null;
        const battery = numberOf(this.slotState("battery"));
        const ring =
            progress !== null
                ? {
                      value: progress,
                      label: this.text("common.done"),
                      color: this.activity === "mowing" ? "var(--success-color, #43a047)" : "var(--primary-color)",
                  }
                : battery !== null
                  ? { value: battery, label: this.text("common.battery"), color: this.batteryColor(battery) }
                  : null;
        return html`
            <div class="top">
                <div class="ring" style="--value: ${ring?.value ?? 0}; --ring-color: ${ring?.color ?? "var(--primary-color)"}">
                    <div>
                        ${
                            ring
                                ? html`<b>${this.percent(ring.value)}</b><span>${ring.label}</span>`
                                : html`<ha-icon icon=${DEFAULT_ICON}></ha-icon>`
                        }
                    </div>
                </div>
                <div class="texts">${this.lines(progress !== null)}</div>
            </div>
        `;
    }

    /** The lines beside the ring. */
    private lines(ringShowsProgress: boolean): TemplateResult[] {
        const lines: TemplateResult[] = [];
        const battery = this.hasValue("battery") ? this.format("battery") : null;
        const elapsed = this.duration(minutesOf(this.slotState("elapsed")));
        if (this.activity === "mowing") {
            const left = this.duration(minutesOf(this.slotState("time_left")));
            if (left) {
                lines.push(this.line("mdi:timer-sand", this.text("common.time_left", { time: left })));
            }
            if (battery && ringShowsProgress) {
                lines.push(
                    this.line(
                        "mdi:battery-outline",
                        elapsed
                            ? this.text("common.battery_elapsed", { battery, elapsed })
                            : this.text("common.battery_value", { battery }),
                        true,
                    ),
                );
            } else if (elapsed) {
                // The ring shows the battery, so the time elapsed goes on a line of its own.
                lines.push(this.line("mdi:timer-outline", this.text("common.elapsed", { elapsed }), true));
            }
        } else if (hasTask(this.activity)) {
            if (battery && ringShowsProgress) {
                lines.push(this.line(this.batteryIcon(), this.text("common.battery_value", { battery })));
            }
        } else {
            const mowed = this.lastMowedText();
            if (mowed) {
                lines.push(this.line("mdi:history", mowed));
            }
        }
        if (this.hasValue("mileage") && this.activity !== "mowing") {
            lines.push(this.line("mdi:map-marker-distance", this.text("common.mileage", { value: this.format("mileage") }), true));
        }
        return lines;
    }

    /** A line with its icon, cut short where it doesn't fit, with its whole text as its tooltip. */
    private line(icon: string, content: string, quiet = false): TemplateResult {
        return html`<div class="fact ${quiet ? "quiet" : ""}">
            <ha-icon icon=${icon}></ha-icon><span title=${content}>${content}</span>
        </div>`;
    }

    /** With a picture: the picture, and beside it the battery and the time left, the task's bar, and its progress or the last mowing. */
    private pictureTop(): TemplateResult {
        const task = hasTask(this.activity);
        const progress = task ? numberOf(this.slotState("progress")) : null;
        const left = this.activity === "mowing" ? this.duration(minutesOf(this.slotState("time_left"))) : null;
        const elapsed = this.duration(minutesOf(this.slotState("elapsed")));
        const battery = this.hasValue("battery") ? `${this.format("battery")}${this.chargingNote()}` : null;
        const first = [battery, left ? this.text("common.time_left", { time: left }) : null].filter(Boolean).join(" · ");
        const below =
            progress !== null
                ? elapsed && this.activity === "mowing"
                    ? this.text("common.progress_elapsed", { progress: this.percent(progress), elapsed })
                    : this.text("common.progress_done", { progress: this.percent(progress) })
                : null;
        const mileage =
            this.hasValue("mileage") && this.activity !== "mowing" ? this.text("common.mileage", { value: this.format("mileage") }) : null;
        return html`
            <div class="top">
                ${this.opener(
                    `picture ${this.pictureClass()}`,
                    "",
                    html`<img src=${this.picture!} alt=${this.name()} @load=${this.pictureLoaded} @error=${this.pictureFailed} />`,
                )}
                <div class="texts">
                    ${first ? this.line(battery ? this.batteryIcon() : "mdi:timer-sand", first) : nothing}
                    ${progress !== null ? this.bar(progress) : nothing} ${below ? this.line("mdi:progress-check", below, true) : nothing}
                    ${!task && this.lastMowedText() ? this.line("mdi:history", this.lastMowedText()!) : nothing}
                    ${mileage ? this.line("mdi:map-marker-distance", mileage, true) : nothing}
                </div>
            </div>
        `;
    }

    /** The task's progress as a line, in the success colour while mowing. */
    private bar(progress: number): TemplateResult {
        return html`<div class="bar ${this.activity}"><i style="width: ${Math.min(100, Math.max(0, progress))}%"></i></div>`;
    }

    /**
     * The full layout's problems as pills on their line, each opening a popup with its text. Those that don't fit in words
     * are marks after them, and their pills are laid out out of sight, so they can still be measured. With no problems the
     * line says so.
     */
    private pills(): TemplateResult {
        if (!this.notices.length) {
            return html`<div class="pills">
                <span class="all-well"><ha-icon icon="mdi:check-circle-outline"></ha-icon>${this.text("notice.none")}</span>
            </div>`;
        }
        const words = Math.min(this.pillFit.words, this.notices.length);
        return html`<div class="pills">
            ${this.notices.map(
                (notice, index) =>
                    html`<button
                        class="pill ${LEVEL_TONES[notice.level]} ${index >= words ? "aside" : ""}"
                        data-tip
                        tabindex=${index >= words ? -1 : 0}
                        aria-hidden=${index >= words ? "true" : "false"}
                        .mowerTip=${[notice]}
                    >
                        <ha-icon icon=${NOTICE_ICONS[notice.id]}></ha-icon>${this.noticeLabel(notice)}
                    </button>`,
            )}
            ${this.marks(this.pillFit.marks, this.notices.slice(words))}
        </div>`;
    }

    /** Problems as marks, at most `max`, the last one standing for itself and the rest with a badge of their count. */
    private marks(max: number, shown = this.notices): TemplateResult | typeof nothing {
        if (!shown.length) return nothing;
        const drawn = Math.max(1, Math.min(max, shown.length));
        const groups = shown.slice(0, drawn - 1).map((notice) => [notice]);
        groups.push(shown.slice(drawn - 1));
        return html`<span class="marks">
            ${groups.map(
                (group) =>
                    html`<button
                        class="mark ${LEVEL_TONES[group[0].level]}"
                        data-tip
                        aria-label=${group.map((notice) => this.noticeLabel(notice)).join(", ")}
                        .mowerTip=${group}
                    >
                        <ha-icon icon=${NOTICE_ICONS[group[0].id]}></ha-icon>
                        ${group.length > 1 ? html`<span class="badge">${group.length}</span>` : nothing}
                    </button>`,
            )}
        </span>`;
    }

    private readonly onTipOver = (event: PointerEvent): void => {
        if (event.pointerType === "touch" || this.tipPinned) return;
        const target = (event.target as HTMLElement).closest<Tipped>("[data-tip]");
        if (target && target !== this.tipFor) this.showTip(target, false);
    };

    private readonly onTipOut = (event: PointerEvent): void => {
        if (this.tipPinned || !this.tipFor) return;
        if (!this.tipFor.contains(event.relatedTarget as Node | null)) this.hideTip();
    };

    /** Focus leaving the part closes a popup it opened, unless the popup is pinned. */
    private readonly onTipBlur = (event: FocusEvent): void => {
        if (this.tipPinned || !this.tipFor) return;
        if (!this.tipFor.contains(event.relatedTarget as Node | null)) this.hideTip();
    };

    /** A pill or a mark reached by the keyboard shows its popup, which Enter then pins. */
    private readonly onTipFocus = (event: FocusEvent): void => {
        const target = event.target as HTMLElement;
        if (!target.matches(":focus-visible") || this.tipPinned) return;
        const tipped = target.closest<Tipped>("[data-tip]");
        if (tipped) this.showTip(tipped, false);
    };

    /**
     * A click or a tap on a pill or a mark pins its popup, or closes it again, and opens nothing else. A click in a pinned
     * popup is its own, for its buttons. Any other click closes it and goes on to whatever it opens.
     */
    private readonly tipClick = {
        handleEvent: (event: MouseEvent): void => {
            const element = event.target as HTMLElement;
            if (element.closest(".tip")) return;
            const target = element.closest<Tipped>("[data-tip]");
            if (!target) {
                this.hideTip();
                return;
            }
            event.stopPropagation();
            if (this.tipFor === target && this.tipPinned) {
                this.hideTip();
                return;
            }
            this.showTip(target, true);
        },
        capture: true,
    };

    /**
     * Shows the popup under its part, or over it where the card has no room below, and inside the card's sides. Each
     * problem is a block: its icon and name as its header, its text under that, and a button to dismiss an error the
     * mower is past.
     */
    private showTip(target: Tipped, pinned: boolean): void {
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        const tip = card?.querySelector<HTMLElement>(":scope > .tip");
        const shown = target.mowerTip;
        if (!card || !tip || !shown?.length) return;
        render(
            shown.map(
                (notice) =>
                    html`<div class="tip-block ${LEVEL_TONES[notice.level]}">
                        <div class="tip-title"><ha-icon icon=${NOTICE_ICONS[notice.id]}></ha-icon>${this.noticeLabel(notice)}</div>
                        <div class="tip-text">${this.noticeText(notice)}</div>
                        ${
                            this.dismissible(notice)
                                ? html`<div class="tip-buttons">
                                      <button class="dismiss" @click=${() => this.dismiss(notice)}>${this.text("notice.dismiss")}</button>
                                  </div>`
                                : nothing
                        }
                    </div>`,
            ),
            tip,
        );
        tip.hidden = false;
        tip.classList.toggle("pinned", pinned);
        this.tipFor?.classList.remove("open");
        target.classList.toggle("open", pinned);
        this.tipFor = target;
        this.tipPinned = pinned;
        if (pinned) document.addEventListener("click", this.outsideClick, true);
        // Drawn distances are unscaled, as a dialog opening draws the card scaled and the popup's place is the layout's.
        const box = card.getBoundingClientRect();
        const scale = card.offsetWidth ? box.width / card.offsetWidth : 1;
        const part = target.getBoundingClientRect();
        const width = tip.offsetWidth;
        const height = tip.offsetHeight;
        const centre = (part.left + part.width / 2 - box.left) / scale;
        const below = (part.bottom - box.top) / scale + TIP_GAP_PX;
        const above = (part.top - box.top) / scale - TIP_GAP_PX - height;
        tip.style.left = `${Math.max(TIP_GAP_PX, Math.min(card.clientWidth - width - TIP_GAP_PX, centre - width / 2))}px`;
        tip.style.top = `${below + height <= card.clientHeight || above < 0 ? below : above}px`;
    }

    private readonly hideTip = (): void => {
        const tip = this.renderRoot.querySelector<HTMLElement>("ha-card > .tip");
        if (tip) {
            tip.hidden = true;
            tip.classList.remove("pinned");
        }
        this.tipFor?.classList.remove("open");
        this.tipFor = undefined;
        this.tipPinned = false;
        document.removeEventListener("click", this.outsideClick, true);
    };

    /** A click anywhere else on the page closes a pinned popup. One in the card is the card's own to handle. */
    private readonly outsideClick = (event: MouseEvent): void => {
        if (!event.composedPath().includes(this)) this.hideTip();
    };

    /**
     * An error the mower is past but its sensor still reports, as Mammotion's low battery while it charges. One the
     * mower is still in stays. The dismissal is kept by the error's time.
     */
    private dismissible(notice: Notice): boolean {
        return notice.id === "error" && !!notice.values.time && this.activity !== "error";
    }

    private dismiss(notice: Notice): void {
        const entityId = this.config!.entity;
        this.dismissals = new Map(this.dismissals).set(entityId, Number(notice.values.time));
        try {
            localStorage.setItem(`mower-status-card.dismissed.${entityId}`, notice.values.time);
        } catch {
            // Kept for this page only, in dismissals.
        }
        this.hideTip();
    }

    private noticeLabel(notice: Notice): string {
        const form = notice.id === "missing" ? (notice.values.count === "1" ? "_one" : "_other") : "";
        return this.text(`notice.${notice.id}${form}`, notice.values);
    }

    private noticeText(notice: Notice): string {
        const values = notice.values;
        switch (notice.id) {
            case "error": {
                if (!values.text) {
                    return this.text("notice.error_generic");
                }
                if (!values.time) {
                    return values.text;
                }
                const when = this.whenText(Number(values.time));
                return this.text("notice.error_text", {
                    when: when.charAt(0).toLocaleUpperCase(this.language()) + when.slice(1),
                    text: values.text,
                });
            }
            case "positioning":
                return [
                    values.generic ? this.text("notice.positioning_generic") : "",
                    values.rtk ? this.text("notice.positioning_rtk", { state: values.rtk }) : "",
                    values.vision ? this.text("notice.positioning_vision") : "",
                    values.satellites ? this.text("notice.positioning_satellites", { count: values.satellites }) : "",
                ]
                    .filter(Boolean)
                    .join(" ");
            case "missing":
                return values.ids;
            default:
                return this.text(`notice.${notice.id}_text`, values);
        }
    }

    /**
     * The main button, then cancel and dock as round icon buttons: on a line all three as icons, the dock and then the
     * cancel button left out as the line gives them up. A button the mower can't use is left out, one it can't use now is
     * greyed.
     */
    private buttons(mower: HassEntity, line: boolean): TemplateResult {
        const unavailable = this.activity === "unavailable";
        const features = Number(mower.attributes.supported_features ?? 0);
        const main = mainAction(this.activity, features);
        const mainParts = {
            pause: { icon: "mdi:pause", enabled: !!(features & FEATURE_PAUSE) },
            dock: { icon: "mdi:home-import-outline", enabled: true },
            continue: { icon: "mdi:play-pause", enabled: !!this.slots.continue || !!(features & FEATURE_START_MOWING) },
            start: { icon: "mdi:play", enabled: !!(features & FEATURE_START_MOWING) },
        }[main];
        const label = this.text(this.mainLabel(main));
        const stop =
            this.config!.show_cancel === false || (line && this.lineSteps >= STOP_STEP)
                ? nothing
                : this.slots.cancel
                  ? this.stopButton("cancel", unavailable, () =>
                        this.perform("button.press", this.slots.cancel!, { text: this.text("action.cancel_confirm") }),
                    )
                  : features & FEATURE_STOP
                    ? this.stopButton("stop", unavailable, () =>
                          this.perform("lawn_mower.stop", this.config!.entity, { text: this.text("action.stop_confirm") }),
                      )
                    : nothing;
        const dock =
            features & FEATURE_DOCK && main !== "dock" && !(line && this.lineSteps >= DOCK_STEP)
                ? html`<button
                      class="round dock"
                      title=${this.text("action.dock")}
                      aria-label=${this.text("action.dock")}
                      ?disabled=${unavailable || this.activity === "docked" || this.charging()}
                      @click=${() => this.perform("lawn_mower.dock", this.config!.entity)}
                  >
                      <ha-icon icon="mdi:home-import-outline"></ha-icon>
                  </button>`
                : nothing;
        return html`
            <div class=${line ? "line-buttons" : "buttons"}>
                <button
                    class=${line ? "round main" : "main"}
                    title=${label}
                    aria-label=${label}
                    ?disabled=${unavailable || !mainParts.enabled}
                    @click=${() => this.main(main)}
                >
                    <ha-icon icon=${mainParts.icon}></ha-icon>${line ? nothing : html`<span>${label}</span>`}
                </button>
                ${stop} ${dock}
            </div>
        `;
    }

    /**
     * Cancel, through the integration's own cancel button, or Home Assistant's stop for a mower that has no such button.
     * Either asks first, and only while a task is under way.
     */
    private stopButton(kind: "cancel" | "stop", unavailable: boolean, press: () => void): TemplateResult {
        return html`<button
            class="round stop"
            title=${this.text(`action.${kind}`)}
            aria-label=${this.text(`action.${kind}`)}
            ?disabled=${unavailable || !hasTask(this.activity)}
            @click=${press}
        >
            <ha-icon icon="mdi:stop"></ha-icon>
        </button>`;
    }

    /** A mower with a continue button of its own works in tasks, as Mammotion's do. Any other just mows. */
    private mainLabel(action: MainAction): string {
        return action === "pause" || action === "dock" || this.slots.continue ? `action.${action}` : `action.${action}_mowing`;
    }

    private main(action: MainAction): void {
        const mower = this.config!.entity;
        if (action === "pause") {
            this.perform("lawn_mower.pause", mower);
        } else if (action === "dock") {
            this.perform("lawn_mower.dock", mower);
        } else if (action === "continue" && this.slots.continue) {
            this.perform("button.press", this.slots.continue);
        } else {
            this.perform("lawn_mower.start_mowing", mower);
        }
    }

    /** Through Home Assistant's own action handling, so a confirmation is its own dialog. */
    private perform(service: string, entityId: string, confirmation?: { text: string }): void {
        const tapAction: Action = { action: "perform-action", perform_action: service, target: { entity_id: entityId } };
        if (confirmation) {
            tapAction.confirmation = confirmation;
        }
        this.dispatchEvent(
            new CustomEvent("hass-action", {
                detail: { config: { entity: entityId, tap_action: tapAction }, action: "tap" },
                bubbles: true,
                composed: true,
            }),
        );
    }

    /**
     * The picture, the first of these that hasn't failed: the card's own, the integration's picture entity, the mower
     * entity's own, and Mammotion's model pictures when ha-mammotion-assets is there. An image entity's state says
     * nothing of its picture (Sunseeker's stays unknown whether there is one or not), so a picture is known to work only
     * once it loads.
     */
    private findPicture(mower: HassEntity | undefined): void {
        const config = this.config!;
        const device = this.device();
        const platform = platformOf(this.hass!, config.entity);
        const own = [
            config.image,
            this.slotState("picture")?.attributes.entity_picture as string | undefined,
            mower?.attributes.entity_picture as string | undefined,
        ].filter((url): url is string => !!url);
        const key = [config.show_image, ...own, config.image_variant, platform, device?.name].join("|");
        if (key === this.pictureKey) {
            return;
        }
        this.pictureKey = key;
        if (config.show_image === false) {
            this.picture = null;
            return;
        }
        const usable = (url: string) => !this.failedPictures.has(pictureAddress(url));
        const first = own.findIndex(usable);
        // A failed picture ahead of the one shown may work with its next token, as an image entity's comes every five
        // minutes and an integration's picture can fail while its cloud is slow.
        own.slice(0, first === -1 ? own.length : first).forEach((url) => this.retryPicture(url, key));
        if (first !== -1) {
            this.picture = own[first];
            return;
        }
        const models = (platform === "mammotion" ? mammotionPictures(device?.name, config.image_variant) : []).filter(usable);
        // A model picture shown stays until the search has found which model goes now, such as the standard one after the
        // white, so the card doesn't drop to the gauge in between. Anything else gives way at once.
        if (!isModelPicture(this.picture)) {
            this.picture = null;
        }
        void (async () => {
            for (const url of models) {
                if (await pictureExists(url)) {
                    // A search started meanwhile, or a picture ahead of the models that came back, goes first.
                    if (this.pictureKey === key && (this.picture === null || isModelPicture(this.picture))) {
                        this.picture = url;
                    }
                    return;
                }
            }
            // No model picture this time, such as for a Luba 2, which has none.
            if (this.pictureKey === key && isModelPicture(this.picture)) {
                this.picture = null;
            }
        })();
    }

    /** Loads a failed picture again in the background, and searches again once it loads, as it goes ahead of what is shown. */
    private retryPicture(url: string, key: string): void {
        const probe = new Image();
        probe.onload = () => {
            if (this.pictureKey === key) {
                this.failedPictures.delete(pictureAddress(url));
                this.pictureKey = undefined;
                this.requestUpdate();
            }
        };
        probe.src = url;
    }

    private pictureClass(): string {
        if (isModelPicture(this.picture)) {
            return "model";
        }
        return this.framedPictures.has(pictureAddress(this.picture!)) ? "own framed" : "own";
    }

    /** A picture of the mower's own that is transparent at its corners, a cut-out, gets the same frame as a model picture. */
    private pictureLoaded = (event: Event): void => {
        const img = event.target as HTMLImageElement;
        if (isModelPicture(this.picture)) {
            return;
        }
        const address = pictureAddress(img.src);
        const framed = hasTransparentCorners(img);
        if (framed !== this.framedPictures.has(address)) {
            const pictures = new Set(this.framedPictures);
            if (framed) {
                pictures.add(address);
            } else {
                pictures.delete(address);
            }
            this.framedPictures = pictures;
        }
    };

    /** A picture that doesn't load, such as a mistyped address, gives the card its gauge back rather than a broken image. */
    private pictureFailed = (): void => {
        if (this.picture) {
            this.failedPictures.add(pictureAddress(this.picture));
        }
        this.picture = null;
        // Searched again, so the next source, such as Mammotion's model picture, gets its turn.
        this.pictureKey = undefined;
    };

    /** Reads when the mower last started and stopped mowing, whenever its state changes. */
    private readHistory(mower: HassEntity | undefined): void {
        if (!mower || !this.hass) {
            return;
        }
        const entityId = this.config!.entity;
        // The platform too: the registry can arrive after the first states, and with it the preset that reads the history.
        const key = `${entityId}|${mower.state}|${mower.last_changed}|${platformOf(this.hass, entityId) ?? ""}`;
        if (key === this.historyKey) {
            return;
        }
        // Another mower's time would show until its own history arrives, so it goes first.
        if (!this.historyKey?.startsWith(`${entityId}|`)) {
            this.lastMowed = undefined;
            this.lastStart = null;
        }
        this.historyKey = key;
        const preset = this.preset;
        const activity = this.activity;
        this.hass
            .callWS<Record<string, Array<{ s: string; lu: number; lc?: number }>>>({
                type: "history/history_during_period",
                start_time: new Date(Date.now() - HISTORY_DAYS * 86_400_000).toISOString(),
                entity_ids: [entityId],
                minimal_response: true,
                no_attributes: true,
                significant_changes_only: false,
            })
            .then(
                (history) => {
                    if (this.historyKey !== key) {
                        return;
                    }
                    // The integration's own words, such as Sunseeker's "working", as Home Assistant's.
                    const rows = (history[entityId] ?? []).map((row) => ({ ...row, s: activityOf(preset, row.s) }));
                    if (!rows.length) {
                        this.lastMowed = undefined;
                        this.lastStart = null;
                        return;
                    }
                    // The recorder writes its database every few seconds, so the change that started this read is often not
                    // in it yet. The state the card already has stands in for it.
                    if (rows[rows.length - 1].s !== activity) {
                        rows.push({ s: activity, lu: Date.parse(mower.last_changed) / 1000 });
                    }
                    const end = lastMowingEnd(rows);
                    this.lastMowed = end === null ? { since: rows[0].lu * 1000 } : { end };
                    this.lastStart = lastMowingStart(rows);
                },
                () => {
                    if (this.historyKey === key) {
                        this.lastMowed = undefined;
                        this.lastStart = null;
                    }
                },
            );
    }

    /** When it last mowed, or how long the history goes back without a mowing in it, so a shorter history isn't overstated. */
    private lastMowedText(): string | null {
        if (!this.lastMowed) {
            return null;
        }
        if ("end" in this.lastMowed) {
            return this.text("common.last_mowed", { when: this.whenText(this.lastMowed.end) });
        }
        const days = Math.floor((Date.now() - this.lastMowed.since) / 86_400_000);
        // A day or less of history without mowing says nothing worth a line, and "over 1 days" isn't a sentence.
        return days >= 2 ? this.text("common.last_mowed_long_ago", { days: String(days) }) : null;
    }

    /** A moment as its day ("tänään", "ke 14.10.") and its time ("klo 15.18"), in the viewer's language. */
    private whenParts(time: number): { day: string; time: string } {
        const timeZone = this.timeZone();
        // The calendar day as a number, so "yesterday" holds on the 23- and 25-hour days of the clock changes too.
        const dayNumber = (value: number) => {
            const parts = dateFormat("en", { timeZone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(value);
            const part = (type: string) => Number(parts.find((entry) => entry.type === type)?.value);
            return Date.UTC(part("year"), part("month") - 1, part("day")) / 86_400_000;
        };
        // "system" follows the browser's own locale, as Home Assistant itself does, not the language Home Assistant is in.
        const format = this.hass?.locale?.time_format;
        const hour12 =
            format === "12"
                ? true
                : format === "24"
                  ? false
                  : format === "system"
                    ? dateFormat(undefined, { hour: "numeric" }).resolvedOptions().hour12
                    : undefined;
        const clock = dateFormat(this.language(), { timeZone, hour: "numeric", minute: "2-digit", hour12 }).format(time);
        const daysAgo = dayNumber(Date.now()) - dayNumber(time);
        const day =
            daysAgo === 0
                ? this.text("when.today")
                : daysAgo === 1
                  ? this.text("when.yesterday")
                  : dateFormat(this.language(), { timeZone, weekday: "short", day: "numeric", month: "numeric" }).format(time);
        return { day, time: this.text("when.time", { clock }) };
    }

    private whenText(time: number): string {
        return this.text("when.format", this.whenParts(time));
    }

    /** "46 %" in Finnish, "46%" in English: each language's own way, as Home Assistant writes the battery. */
    private percent(value: number): string {
        return percentFormat(this.language()).format(value / 100);
    }

    private duration(minutes: number | null): string | null {
        if (minutes === null || minutes <= 0) {
            return null;
        }
        const total = Math.round(minutes);
        return withUnit(
            total < 60
                ? this.text("duration.minutes", { minutes: String(total) })
                : this.text("duration.hours", { hours: String(Math.floor(total / 60)), minutes: String(total % 60) }),
        );
    }

    /** The mower's state in words, with a note on charging unless left out. */
    private stateText(mower: HassEntity, withCharging = true): string {
        const text = mower.state === "unavailable" ? this.text("common.unavailable") : this.stateWord(mower);
        return withCharging ? `${text}${this.chargingNote()}` : text;
    }

    private stateWord(mower: HassEntity): string {
        const preset = this.preset;
        // An integration with words of its own for its states keeps them, as they say more than the standard six. A state
        // its map doesn't name, such as an older Sunseeker's error text, reads as the standard state it stands for.
        if (preset?.states?.[mower.state] && !preset.plainStates?.includes(mower.state)) {
            return this.hass!.formatEntityState(mower);
        }
        // A standard state reads alike for every mower: in the card's own word where it has one, as Home Assistant hasn't
        // translated idle, returning and error into every language, else in Home Assistant's.
        return (
            translateOwn(this.language(), `state.${this.activity}`) ??
            (this.hass!.localize(`component.lawn_mower.entity_component._.state.${this.activity}`) || this.hass!.formatEntityState(mower))
        );
    }

    /** A mowing or returning mower isn't charging, whatever a lagging charging sensor says. Without a sensor, the preset's states tell. */
    private charging(): boolean {
        if (this.activity === "mowing" || this.activity === "returning") {
            return false;
        }
        return this.slotState("charging")?.state === "on" || this.chargingByState();
    }

    private chargingByState(): boolean {
        return !!this.preset?.chargingStates?.includes(this.hass?.states[this.config!.entity]?.state ?? "");
    }

    /** ", lataa" after a state or a battery, unless the state itself already says so, as Sunseeker's "Lataa" does. */
    private chargingNote(): string {
        return this.charging() && !this.chargingByState() ? `, ${this.text("common.charging")}` : "";
    }

    private batteryIcon(): string {
        const level = numberOf(this.slotState("battery"));
        if (level === null) {
            return "mdi:battery-unknown";
        }
        const step = Math.round(level / 10) * 10;
        if (this.charging()) {
            return step >= 100 ? "mdi:battery-charging-100" : `mdi:battery-charging-${Math.max(10, step)}`;
        }
        return step >= 100 ? "mdi:battery" : step < 10 ? "mdi:battery-outline" : `mdi:battery-${step}`;
    }

    private batteryColor(level: number): string {
        if (level < 15) {
            return "var(--error-color, #db4437)";
        }
        return level < 30 ? "var(--warning-color, #ffa600)" : "var(--primary-color)";
    }

    /** A slot's state with its unit, in the user's number format. */
    private format(slot: Slot): string {
        return withUnit(this.hass!.formatEntityState(this.slotState(slot)!));
    }

    private name(): string {
        const device = this.device();
        const state = this.hass?.states[this.config!.entity];
        return (
            this.config?.name?.trim() ||
            device?.name_by_user ||
            device?.name ||
            (state && this.hass?.formatEntityName?.(state, [{ type: "device" }, { type: "entity" }])) ||
            String(state?.attributes.friendly_name ?? this.config!.entity)
        );
    }

    private device() {
        const deviceId = this.hass?.entities?.[this.config!.entity]?.device_id;
        return deviceId ? this.hass?.devices?.[deviceId] : undefined;
    }

    private slotState(slot: Slot): HassEntity | undefined {
        const id = this.slots[slot];
        return id ? this.hass?.states[id] : undefined;
    }

    /** Whether a slot holds a number to show, as an unavailable or unknown sensor has none. */
    private hasValue(slot: Slot): boolean {
        return numberOf(this.slotState(slot)) !== null;
    }

    private slotStates(): Partial<Record<Slot, HassEntity>> {
        return Object.fromEntries(
            Object.keys(this.slots)
                .map((slot) => [slot, this.slotState(slot as Slot)])
                .filter(([, entity]) => !!entity),
        );
    }

    private timeZone(): string | undefined {
        return this.hass?.locale?.time_zone === "server" ? this.hass.config?.time_zone : undefined;
    }

    /** A text in the viewer's language, with `{name}` in it replaced, so a translation can put the value where it reads right. */
    private text(key: string, values: Record<string, string> = {}): string {
        return translate(this.language(), key).replace(/\{(\w+)\}/g, (match, name: string) => values[name] ?? match);
    }

    private language(): string {
        return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
    }

    static get styles(): CSSResultGroup {
        return [
            lookHeader,
            lookLine,
            lookMessage,
            css`
                /*
                 * A column of the card's height, its rows', with a gap between each two parts. What the rows leave over
                 * widens the gaps first, by up to 12 px each, and the edges above and below take the rest.
                 */
                ha-card {
                    /* The icons' size where a part doesn't set its own. */
                    --mdc-icon-size: 16px;
                    box-sizing: border-box;
                    /* ha-card's own transition covers every property, so the card would change size slowly. */
                    transition: none;
                    display: flex;
                    flex-direction: column;
                    position: relative;
                    padding: 16px;
                    container-type: inline-size;
                    font-variant-numeric: tabular-nums;
                }

                ha-card.narrow {
                    padding: 12px;
                }

                ha-card.line {
                    flex-direction: row;
                    padding: 12px;
                }

                .gap,
                .edge {
                    display: block;
                    flex: none;
                }

                .gap {
                    flex: 1000 0 12px;
                    max-height: 24px;
                }

                .gap.small {
                    flex-basis: 8px;
                    max-height: 20px;
                }

                /* Four rows leave the full layout 12 px gaps, less beside a picture whose texts stand taller than it. */
                .full .gap {
                    flex-basis: 8px;
                }

                .edge {
                    flex: 1 0 0;
                }

                button {
                    font: inherit;
                    color: inherit;
                    background: none;
                    border: 0;
                    padding: 0;
                    cursor: pointer;
                    text-align: inherit;
                }

                button:focus-visible {
                    outline: 2px solid var(--primary-color);
                    outline-offset: 1px;
                }

                ha-icon {
                    flex: none;
                    display: flex;
                }

                .look-disc ha-state-icon {
                    display: flex;
                }

                .look-disc.success,
                .look-disc.error {
                    --look-state: var(--state);
                }

                .success {
                    --state: var(--success-color, #43a047);
                }

                .error {
                    --state: var(--error-color, #db4437);
                }

                .warning {
                    --state: var(--warning-color, #ffa600);
                }

                .info {
                    --state: var(--info-color, #039be5);
                }

                .unavailable .look-disc {
                    opacity: 0.5;
                }

                /* A hold on a touch screen would otherwise select the text, or open the browser's menu for the picture. */
                .acts {
                    user-select: none;
                    -webkit-touch-callout: none;
                }

                .acts img {
                    pointer-events: none;
                }

                /* The title, and the state on a line, which opens the mower and is underlined on hover as a text button is. */
                .name {
                    min-width: 0;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }

                /* The state: a pill that shows, in its colour on a 15 % tint, or neutral. */
                .state-pill {
                    flex: none;
                    max-width: 50%;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                    font-size: 12px;
                    line-height: 18px;
                    padding: 0 8px;
                    border-radius: 999px;
                    color: var(--secondary-text-color);
                    background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                }

                .state-pill.success,
                .state-pill.error {
                    color: var(--state);
                    background: color-mix(in srgb, var(--state) 15%, transparent);
                }

                /* The ring or the picture, and the lines beside it, each one line cut short. */
                .top {
                    flex: none;
                    display: flex;
                    align-items: center;
                    gap: 14px;
                    min-width: 0;
                }

                .ring {
                    --size: 76px;
                    width: var(--size);
                    height: var(--size);
                    flex: none;
                    position: relative;
                    display: grid;
                    place-items: center;
                }

                /* Cut open in the middle rather than covered, as a theme's card background may be see-through. */
                .ring::before {
                    content: "";
                    position: absolute;
                    inset: 0;
                    border-radius: 50%;
                    mask: radial-gradient(closest-side, transparent calc(100% - 7.5px), #000 calc(100% - 6.5px));
                    background: conic-gradient(
                        var(--ring-color) calc(var(--value) * 1%),
                        color-mix(in srgb, var(--secondary-text-color) 14%, transparent) 0
                    );
                }

                .ring > div {
                    width: calc(var(--size) - 14px);
                    height: calc(var(--size) - 14px);
                    display: grid;
                    place-content: center;
                    justify-items: center;
                    text-align: center;
                }

                .ring b {
                    font-size: 20px;
                    line-height: 24px;
                    font-weight: 500;
                }

                .ring span {
                    font-size: 11px;
                    line-height: 14px;
                    color: var(--secondary-text-color);
                }

                .ring ha-icon {
                    --mdc-icon-size: 32px;
                    color: var(--secondary-text-color);
                }

                .narrow .ring {
                    --size: 72px;
                }

                .narrow .ring b {
                    font-size: 17px;
                    line-height: 20px;
                }

                .texts {
                    flex: 1 1 auto;
                    min-width: 0;
                    display: flex;
                    flex-direction: column;
                    gap: 4px;
                }

                .fact {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    min-width: 0;
                    font-size: 13px;
                    line-height: 20px;
                }

                .fact ha-icon {
                    color: var(--secondary-text-color);
                }

                .fact > span {
                    min-width: 0;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }

                .quiet {
                    color: var(--secondary-text-color);
                }

                .picture {
                    position: relative;
                    flex: none;
                    width: 100px;
                    height: 76px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 10px;
                }

                .narrow .picture {
                    width: 80px;
                    height: 72px;
                }

                /* Mammotion's model pictures have transparent margins of their own, so they fill a framed box. A cut-out of the
                   mower's own gets the same box, with room around it. */
                .picture.model,
                .picture.framed {
                    overflow: hidden;
                    background: radial-gradient(circle at 50% 60%, var(--divider-color), var(--secondary-background-color));
                }

                .picture.model img {
                    width: 108px;
                    margin-top: 8px;
                }

                .narrow .picture.model img {
                    width: 88px;
                }

                /* Any other picture is shown whole, with no frame, as it may well have a background of its own. */
                .picture.own img {
                    max-width: 100%;
                    max-height: 100%;
                    border-radius: 10px;
                }

                .picture.framed img {
                    max-width: calc(100% - 16px);
                    max-height: calc(100% - 12px);
                    border-radius: 0;
                }

                .unavailable .picture img {
                    filter: grayscale(1) brightness(0.75);
                }

                /* A progress line, 4 px on a 14 % tint, that slides to a new value. */
                .bar {
                    flex: none;
                    height: 4px;
                    border-radius: 2px;
                    overflow: hidden;
                    background: color-mix(in srgb, var(--secondary-text-color) 14%, transparent);
                }

                .texts .bar {
                    margin: 4px 0;
                }

                .bar i {
                    display: block;
                    height: 100%;
                    border-radius: 2px;
                    background: var(--primary-color);
                    transition:
                        width 0.6s ease-out,
                        background-color 0.6s ease-out;
                }

                .bar.mowing i {
                    background: var(--success-color, #43a047);
                }

                .bar-room {
                    flex: none;
                    height: 4px;
                }

                /* The compact status: one line, its text cut short before the marks at its end. */
                .status {
                    flex: none;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    height: 24px;
                    min-width: 0;
                }

                .status-text {
                    flex: 1 1 auto;
                    min-width: 0;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                    font-size: 13px;
                    line-height: 20px;
                }

                .status-text b {
                    font-weight: 600;
                }

                /* The full layout's line of pills, always kept, or of marks in their place. */
                .pills {
                    flex: none;
                    position: relative;
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    height: 26px;
                    min-width: 0;
                }

                /* Pills that open a popup, as card-look.md has them: measured as pills that choose, in their status's colour. */
                .pill {
                    display: inline-flex;
                    align-items: center;
                    gap: 4px;
                    box-sizing: border-box;
                    height: 26px;
                    padding: 3px 10px 3px 8px;
                    border: 1px solid transparent;
                    border-radius: 999px;
                    font-size: 12px;
                    line-height: 18px;
                    white-space: nowrap;
                    color: var(--primary-text-color);
                    background: color-mix(in srgb, var(--state) 15%, transparent);
                }

                .pill ha-icon,
                .mark ha-icon {
                    color: var(--state);
                }

                /* While marks stand in their place: laid out out of sight, so their widths can still be measured. */
                .pill.aside {
                    position: absolute;
                    visibility: hidden;
                    pointer-events: none;
                }

                .pill.open,
                .mark.open {
                    border-color: var(--state);
                }

                .all-well {
                    display: inline-flex;
                    align-items: center;
                    gap: 4px;
                    height: 26px;
                    font-size: 12px;
                    line-height: 18px;
                    color: var(--secondary-text-color);
                }

                .all-well ha-icon {
                    color: var(--success-color, #43a047);
                }

                /* The marks: a pill's tint in a 24 px circle with only its icon, the last one with a badge of its count. */
                .marks {
                    flex: none;
                    display: flex;
                    gap: 4px;
                }

                .mark {
                    position: relative;
                    display: grid;
                    place-items: center;
                    box-sizing: border-box;
                    width: 24px;
                    height: 24px;
                    border: 1px solid transparent;
                    border-radius: 50%;
                    background: color-mix(in srgb, var(--state) 15%, transparent);
                }

                .badge {
                    position: absolute;
                    top: -4px;
                    right: -5px;
                    min-width: 14px;
                    height: 14px;
                    box-sizing: border-box;
                    padding: 0 3px;
                    border-radius: 999px;
                    font-size: 10px;
                    line-height: 14px;
                    font-weight: 700;
                    text-align: center;
                    color: var(--ha-card-background, var(--card-background-color, #fff));
                    background: var(--state);
                }

                /* The buttons: the main one a filled pill in the primary colour, cancel and dock round, all 36 px. */
                .buttons {
                    flex: none;
                    display: flex;
                    gap: 8px;
                    min-width: 0;
                }

                /* A press just outside a button counts too, to the middle of the gap, so a finger has 44 px. */
                .buttons > button {
                    position: relative;
                }

                .buttons > button::after {
                    content: "";
                    position: absolute;
                    inset: -4px;
                }

                .main {
                    flex: 1 1 auto;
                    min-width: 0;
                    height: 36px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 8px;
                    padding: 0 12px;
                    border-radius: 999px;
                    font-weight: 500;
                    color: var(--text-primary-color, #fff);
                    background: var(--primary-color);
                    --mdc-icon-size: 18px;
                }

                .main span {
                    min-width: 0;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }

                .round {
                    flex: none;
                    display: grid;
                    place-items: center;
                    width: 36px;
                    height: 36px;
                    border-radius: 50%;
                    color: var(--primary-text-color);
                    background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                    --mdc-icon-size: 18px;
                }

                .round.stop {
                    background: color-mix(in srgb, var(--error-color, #db4437) 15%, transparent);
                }

                .round.main {
                    padding: 0;
                    color: var(--text-primary-color, #fff);
                    background: var(--primary-color);
                }

                button:disabled {
                    opacity: 0.38;
                    cursor: default;
                }

                /* Where the card is too narrow for the main button's words beside its icon, the icon goes first. A card of 260 px. */
                @container (max-width: 234px) {
                    .buttons .main ha-icon {
                        display: none;
                    }
                }

                /* The line: the shared one, with its marks and its buttons as 32 px icons at its end. */
                .line-buttons {
                    flex: none;
                    display: flex;
                    gap: 6px;
                }

                .line-buttons .round {
                    width: 32px;
                    height: 32px;
                    --mdc-icon-size: 18px;
                }

                .look-line-main.name {
                    color: var(--primary-text-color);
                }

                /* The tooltip box with 8 px of padding, as hosts-overview-card's blocks: a problem's icon and name above its text. */
                .tip {
                    position: absolute;
                    z-index: 2;
                    width: min(240px, calc(100% - 12px));
                    box-sizing: border-box;
                    padding: 8px;
                    border-radius: 8px;
                    font-size: 11px;
                    line-height: 15px;
                    white-space: normal;
                    color: var(--primary-text-color);
                    background: var(--card-background-color, #fff);
                    border: 1px solid var(--divider-color);
                    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
                    pointer-events: none;
                }

                .tip[hidden] {
                    display: none;
                }

                .tip.pinned {
                    pointer-events: auto;
                }

                .tip-block + .tip-block {
                    margin-top: 8px;
                }

                .tip-title {
                    display: flex;
                    align-items: center;
                    gap: 4px;
                    margin-bottom: 4px;
                    font-weight: 600;
                    --mdc-icon-size: 13px;
                }

                .tip-title ha-icon {
                    color: var(--state);
                }

                .tip-text {
                    white-space: pre-line;
                    overflow-wrap: anywhere;
                }

                .tip-buttons {
                    display: flex;
                    justify-content: flex-end;
                    margin-top: 6px;
                }

                .dismiss {
                    font-size: 11px;
                    line-height: 15px;
                    padding: 1px 8px;
                    border: 1px solid var(--divider-color);
                    border-radius: 999px;
                }

                @media (hover: hover) {
                    .name.acts:hover {
                        text-decoration: underline;
                    }

                    .picture.acts::after {
                        content: "";
                        position: absolute;
                        inset: 0;
                        border-radius: inherit;
                        pointer-events: none;
                    }

                    .picture.acts:hover::after {
                        background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                    }

                    .pill:not(.open):hover,
                    .mark:not(.open):hover,
                    .dismiss:hover {
                        border-color: var(--secondary-text-color);
                    }

                    .main:not(:disabled):hover {
                        filter: brightness(1.1);
                    }

                    .round:not(.main):not(.stop):not(:disabled):hover {
                        background: color-mix(in srgb, var(--secondary-text-color) 22%, transparent);
                    }

                    .round.stop:not(:disabled):hover {
                        background: color-mix(in srgb, var(--error-color, #db4437) 26%, transparent);
                    }
                }

                @media (prefers-reduced-motion: reduce) {
                    .bar i {
                        transition: none;
                    }
                }
            `,
        ];
    }
}

/** A problem's level as the class of its colour. */
const LEVEL_TONES: Record<Notice["level"], string> = { red: "error", amber: "warning", blue: "info" };

const NOTICE_ICONS: Record<Notice["id"], string> = {
    error: "mdi:alert-circle-outline",
    positioning: "mdi:crosshairs-question",
    blade: "mdi:saw-blade",
    missing: "mdi:help-circle-outline",
    rain: "mdi:weather-pouring",
    update: "mdi:update",
};

/**
 * A picture's address without its token, written the same way whether it comes from the configuration or from an image's
 * src, which the browser has resolved and encoded, as a space or an ä in a file name is.
 */
function pictureAddress(url: string): string {
    try {
        const address = new URL(url, document.baseURI);
        return address.origin === location.origin ? address.pathname : `${address.origin}${address.pathname}`;
    } catch {
        return url.split(/[?#]/)[0];
    }
}

/** Whether a picture is one of Mammotion's model pictures from ha-mammotion-assets. */
function isModelPicture(url: string | null): boolean {
    return !!url?.startsWith(MAMMOTION_ASSETS);
}

/**
 * Whether a loaded picture is transparent in all four corners, as a cut-out is, read from a copy drawn at 8 by 8 pixels,
 * whose corner pixels come from near the picture's corners. A picture from another server can't be read, and counts as
 * not transparent.
 */
function hasTransparentCorners(img: HTMLImageElement): boolean {
    try {
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 8;
        const context = canvas.getContext("2d");
        if (!context) {
            return false;
        }
        context.drawImage(img, 0, 0, 8, 8);
        const { data } = context.getImageData(0, 0, 8, 8);
        // Clearly see-through, so a photo with rounded corners, only partly so in its corners' pixels, isn't taken for one.
        return [0, 7, 56, 63].every((pixel) => data[pixel * 4 + 3] < 128);
    } catch {
        return false;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "mower-status-card": MowerStatusCard;
    }
}
