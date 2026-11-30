import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { toUpperCase } from "./to-upper-case.js";

describe("toUpperCase", () => {
    it("converts case and honors Turkish", () => {
        expect(toUpperCase("Hello")).toBe("Hello".toLocaleUpperCase());
        expect(toUpperCase({ value: "i", locale: "tr-TR" })).toBe("İ");
        expect(toUpperCase("")).toBe("");
        expect(toUpperCase(null as unknown as string)).toBeUndefined();
        expect(() => toUpperCase({ value: "a", locale: "" })).toThrow(
            RangeError,
        );
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(toUpperCase(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: "",
            expected: "",
            scenario: "an empty string",
        },
        {
            input: "👨‍👩‍👧",
            expected: "👨\u200d👩\u200d👧",
            scenario: "a family emoji grapheme",
        },
        {
            input: "e\u0301",
            expected: "E\u0301",
            scenario: "a combining mark",
        },
        {
            input: "مرحبا",
            expected: "مرحبا",
            scenario: "Arabic text",
        },
        {
            input: "你好",
            expected: "你好",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(toUpperCase(input)).toEqual(expected);
    });
    it("throws when locale is empty or not text", () => {
        expect(() => toUpperCase({ value: "a", locale: "" })).toThrow(
            RangeError,
        );
        expect(() => toUpperCase({ value: "a", locale: 1 as never })).toThrow(
            TypeError,
        );
    });
    it("is idempotent for a safe alphabet", () => {
        fc.assert(
            fc.property(
                fc.string({
                    unit: fc.constantFrom(..."abc -_"),
                    maxLength: 24,
                }),
                (value) => {
                    const once = toUpperCase(value);
                    if (typeof once !== "string") {
                        throw new Error("expected a string");
                    }
                    expect(toUpperCase(once)).toBe(once);
                },
            ),
            { numRuns: 20, seed: 20_261_130 },
        );
    });
});
