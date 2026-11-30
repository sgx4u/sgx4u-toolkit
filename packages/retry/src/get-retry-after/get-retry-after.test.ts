import fc from "fast-check";
import { describe, expect, it, vi } from "vitest";
import { getRetryAfter } from "../index.js";

const now = Date.parse("2026-11-26T22:00:00.000Z");

describe("getRetryAfter", () => {
    it("reads delta-seconds as milliseconds", () => {
        expect(getRetryAfter("2", { now })).toBe(2_000);
        expect(getRetryAfter("0", { now })).toBe(0);
        expect(getRetryAfter("  1.5 ", { now })).toBe(1_500);
    });

    it("turns a negative or past value into 0", () => {
        expect(getRetryAfter("-5", { now })).toBe(0);
        expect(getRetryAfter("Thu, 26 Nov 2026 21:59:59 GMT", { now })).toBe(0);
    });

    it("reads an HTTP date relative to now", () => {
        expect(getRetryAfter("Thu, 26 Nov 2026 22:00:02 GMT", { now })).toBe(
            2_000,
        );
    });

    it("returns undefined for malformed text and empty sources", () => {
        expect(getRetryAfter("soon", { now })).toBeUndefined();
        expect(getRetryAfter("", { now })).toBeUndefined();
        expect(getRetryAfter("  ", { now })).toBeUndefined();
        expect(getRetryAfter(null, { now })).toBeUndefined();
        expect(getRetryAfter(undefined, { now })).toBeUndefined();
        expect(getRetryAfter(12 as never, { now })).toBeUndefined();
    });

    it("prefers retry-after-ms over Retry-After", () => {
        const headers = new Headers({
            "retry-after-ms": "1500",
            "retry-after": "10",
        });
        expect(getRetryAfter(headers, { now })).toBe(1_500);
        expect(getRetryAfter(new Response(null, { headers }), { now })).toBe(
            1_500,
        );
    });

    it("falls through when retry-after-ms is malformed", () => {
        const headers = new Headers({
            "retry-after-ms": "later",
            "retry-after": "3",
        });
        expect(getRetryAfter(headers, { now })).toBe(3_000);
    });

    it("returns 0 for a negative retry-after-ms value", () => {
        expect(
            getRetryAfter(new Headers({ "retry-after-ms": "-20" }), { now }),
        ).toBe(0);
    });

    it("returns undefined for a malformed header and a plain object", () => {
        expect(
            getRetryAfter(new Headers({ "retry-after": "soon" }), { now }),
        ).toBeUndefined();
        expect(getRetryAfter({} as never, { now })).toBeUndefined();
        expect(getRetryAfter(".5", { now })).toBe(500);
        expect(getRetryAfter("9".repeat(400), { now })).toBeUndefined();
    });

    it("returns undefined when neither header is present", () => {
        expect(getRetryAfter(new Headers(), { now })).toBeUndefined();
        expect(
            getRetryAfter(new Response(null, { status: 429 }), { now }),
        ).toBeUndefined();
    });

    it("uses Date.now when now is omitted", () => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date("2026-11-26T22:00:00.000Z"));
        try {
            expect(getRetryAfter("4")).toBe(4_000);
        } finally {
            vi.useRealTimers();
        }
    });

    it("never returns a negative delay or NaN", () => {
        fc.assert(
            fc.property(
                fc.string({ maxLength: 40 }),
                fc.integer({ min: 0, max: 2_000_000_000_000 }),
                (text, now) => {
                    const delay = getRetryAfter(text, { now });
                    return (
                        delay === undefined ||
                        (delay >= 0 && !Number.isNaN(delay))
                    );
                },
            ),
            { numRuns: 40, seed: 20_261_130 },
        );
    });

    it("throws when now is not a finite number", () => {
        expect(() => getRetryAfter("1", { now: Number.NaN })).toThrow(
            RangeError,
        );
        expect(() => getRetryAfter("1", { now: "0" as never })).toThrow(
            TypeError,
        );
        expect(() =>
            getRetryAfter("1", { now: Number.POSITIVE_INFINITY }),
        ).toThrow(/now/);
    });
});
