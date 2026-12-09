/*
 * Whether the problems fit in the room the card keeps for them, from widths measured on the page in the layout's pixels,
 * and how many marks are drawn when they don't.
 */

/**
 * Room for a measure read in fractions of a pixel, so a part exactly as wide as its room still fits, and a width
 * unscaled with floating-point noise counts as the whole pixels it is. Smaller than the 1/64 px a browser lays out in.
 */
const SLACK_PX = 0.01;

/**
 * How many pills of these widths keep their words on a line of `room`, `gap` apart, and how many marks stand for the rest
 * after them: every pill when they all fit, otherwise as many as fit with at least one mark after them, and the marks
 * that fit in what they leave.
 */
export function pillsAndMarks(
    widths: number[],
    room: number,
    gap: number,
    mark: number,
    markGap: number,
): { words: number; marks: number } {
    let used = 0;
    const ends = widths.map((width, index) => (used += width + (index ? gap : 0)));
    if (!widths.length || ends.at(-1)! <= room + SLACK_PX) return { words: widths.length, marks: 0 };
    for (let words = widths.length - 1; words > 0; words--) {
        const left = room - ends[words - 1] - gap;
        if (left + SLACK_PX >= mark) return { words, marks: marksThatFit(widths.length - words, left, mark, markGap) };
    }
    return { words: 0, marks: marksThatFit(widths.length, room, mark, markGap) };
}

/**
 * How many marks of `mark` px are drawn in `room`: all of them when they fit, otherwise as many as fit, the last one
 * standing for itself and the rest. Always at least one, as a problem is never left out of sight.
 */
export function marksThatFit(count: number, room: number, mark: number, gap: number): number {
    if (!count) return 0;
    return Math.min(count, Math.max(1, Math.floor((room + gap + SLACK_PX) / (mark + gap))));
}
