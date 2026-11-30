import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { sliceString } from "./slice-string.js";

describe("sliceString", () => {
    it("matches slice for graphemes and code units", () => {
        expect(sliceString({ value: "hello", start: 1, end: 4 })).toBe("ell");
        expect(sliceString({ value: "hello", start: -2 })).toBe("lo");
        expect(sliceString({ value: "👨‍👩‍👧‍👦", start: 0, end: 1 })).toBe("👨‍👩‍👧‍👦");
        expect(
            sliceString({
                value: "👨‍👩‍👧‍👦",
                start: 0,
                end: 1,
                unit: "codePoint",
            })?.length,
        ).toBeGreaterThan(0);
        expect(sliceString({ value: 1 as unknown as string })).toBeUndefined();
        expect(() =>
            sliceString({ value: "a", unit: "byte" as "grapheme" }),
        ).toThrow(RangeError);
    });

    it("rebuilds the original when the grapheme slices are concatenated", () => {
        fc.assert(
            fc.property(
                fc.string({ maxLength: 30, unit: "grapheme" }),
                fc.integer({ min: 0, max: 30 }),
                fc.integer({ min: 0, max: 30 }),
                (value, firstCut, secondCut) => {
                    const start = Math.min(firstCut, secondCut);
                    const end = Math.max(firstCut, secondCut);
                    const left =
                        sliceString({ value, start: 0, end: start }) ?? "";
                    const middle = sliceString({ value, start, end }) ?? "";
                    const right = sliceString({ value, start: end }) ?? "";
                    expect(left + middle + right).toBe(value);
                },
            ),
            { numRuns: 25, seed: 20_261_130 },
        );
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(sliceString(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: { value: "", start: 1, end: 4 },
            expected: "",
            scenario: "an empty string",
        },
        {
            input: { value: "👨‍👩‍👧", start: 1, end: 4 },
            expected: "",
            scenario: "a family emoji grapheme",
        },
        {
            input: { value: "e\u0301", start: 1, end: 4 },
            expected: "",
            scenario: "a combining mark",
        },
        {
            input: { value: "مرحبا", start: 1, end: 4 },
            expected: "رحب",
            scenario: "Arabic text",
        },
        {
            input: { value: "你好", start: 1, end: 4 },
            expected: "好",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(sliceString(input)).toEqual(expected);
    });
    it("throws when unit is unknown", () => {
        expect(() =>
            sliceString({
                value: "hello",
                start: 1,
                end: 4,
                unit: "nope" as never,
            }),
        ).toThrow(RangeError);
    });
});
