import { describe, expect, it } from "vitest";

import { marksThatFit, pillsAndMarks } from "../src/fit";

describe("pillsAndMarks", () => {
    // Pills 6 px apart on the 296 px line a 320 px card keeps for them, and marks of 24 px, 4 px apart.
    const fit = (widths: number[]) => pillsAndMarks(widths, 296, 6, 24, 4);

    it("keeps every pill in words when they fit, to the line's edge and within a measure's fraction of it", () => {
        expect(fit([66, 128, 80])).toEqual({ words: 3, marks: 0 });
        expect(fit([145, 145])).toEqual({ words: 2, marks: 0 });
        expect(fit([145, 145.005])).toEqual({ words: 2, marks: 0 });
    });

    it("keeps the pills that fit with a mark after them, and marks the rest", () => {
        // 100 and 120 end at 226, which leaves 64 for marks after the gap: two of them.
        expect(fit([100, 120, 90, 80, 70])).toEqual({ words: 2, marks: 2 });
    });

    it("gives up another pill when no mark fits after the last that would", () => {
        // 140 and 140 end at 286, which leaves 4 after the gap. After one, 150 is left for both marks.
        expect(fit([140, 140, 60])).toEqual({ words: 1, marks: 2 });
    });

    it("marks them all when not even the first pill fits beside a mark", () => {
        expect(fit([280, 60, 60])).toEqual({ words: 0, marks: 3 });
    });

    it("keeps nothing when there is nothing", () => {
        expect(fit([])).toEqual({ words: 0, marks: 0 });
    });
});

describe("marksThatFit", () => {
    // Marks of 24 px, 4 px apart.
    it.each<[string, number, number, number]>([
        ["every mark that fits", 5, 120, 4],
        ["all of them when there is room", 3, 136, 3],
        ["one exactly as wide as its room", 2, 52, 2],
        ["at least one, however narrow", 5, 10, 1],
        ["none without problems", 0, 136, 0],
    ])("draws %s", (_name, count, room, drawn) => {
        expect(marksThatFit(count, room, 24, 4)).toBe(drawn);
    });
});
