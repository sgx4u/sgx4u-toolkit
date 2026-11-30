import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { toNoCase } from "./to-no-case.js";

describe("toNoCase", () => {
    it("converts words", () => {
        expect(toNoCase("fooBar")).toBe("foo bar");
        expect(toNoCase("")).toBe("");
        expect(toNoCase(null as unknown as string)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(toNoCase(null as never)).toBeUndefined();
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
            expected: "e\u0301",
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
        expect(toNoCase(input)).toEqual(expected);
    });
    it("throws when locale is empty or not text", () => {
        expect(() => toNoCase({ value: "a", locale: "" })).toThrow(RangeError);
        expect(() => toNoCase({ value: "a", locale: 1 as never })).toThrow(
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
                    const once = toNoCase(value);
                    if (typeof once !== "string") {
                        throw new Error("expected a string");
                    }
                    expect(toNoCase(once)).toBe(once);
                },
            ),
            { numRuns: 20, seed: 20_261_130 },
        );
    });
});

describe("toNoCase with a locale", () => {
    it("uses the locale when converting", () => {
        expect(toNoCase({ value: "hello world", locale: "en" })).toBe(
            "hello world",
        );
    });
});
