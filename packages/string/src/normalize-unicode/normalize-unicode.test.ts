import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { normalizeUnicode } from "./normalize-unicode.js";

describe("normalizeUnicode", () => {
    it("normalizes and is idempotent", () => {
        expect(normalizeUnicode("e\u0301")).toBe("é");
        expect(normalizeUnicode({ value: "é", form: "NFD" })).toBe("e\u0301");
        expect(normalizeUnicode("")).toBe("");
        expect(normalizeUnicode(null as unknown as string)).toBeUndefined();
        expect(() =>
            normalizeUnicode({ value: "a", form: "nope" as "NFC" }),
        ).toThrow(RangeError);
    });

    it("is idempotent for random strings", () => {
        fc.assert(
            fc.property(fc.string({ maxLength: 40 }), (value) => {
                const once = normalizeUnicode(value);
                expect(normalizeUnicode(once ?? "")).toBe(once);
            }),
            { numRuns: 30, seed: 20_261_130 },
        );
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(normalizeUnicode(null as never)).toBeUndefined();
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
            expected: "é",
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
        expect(normalizeUnicode(input)).toEqual(expected);
    });
});
