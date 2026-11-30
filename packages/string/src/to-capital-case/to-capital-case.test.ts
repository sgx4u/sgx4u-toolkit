import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { toCapitalCase } from "./to-capital-case.js";

describe("toCapitalCase", () => {
    it("converts words", () => {
        expect(toCapitalCase("fooBar")).toBe("Foo Bar");
        expect(toCapitalCase("")).toBe("");
        expect(toCapitalCase(null as unknown as string)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(toCapitalCase(null as never)).toBeUndefined();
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
        expect(toCapitalCase(input)).toEqual(expected);
    });
    it("throws when locale is empty or not text", () => {
        expect(() => toCapitalCase({ value: "a", locale: "" })).toThrow(
            RangeError,
        );
        expect(() => toCapitalCase({ value: "a", locale: 1 as never })).toThrow(
            TypeError,
        );
    });
    it("is idempotent for a safe alphabet", () => {
        fc.assert(
            fc.property(
                fc.string({
                    unit: fc.constantFrom(..."abcXYZ -_"),
                    maxLength: 24,
                }),
                (value) => {
                    const once = toCapitalCase(value);
                    if (typeof once !== "string") {
                        throw new Error("expected a string");
                    }
                    expect(toCapitalCase(once)).toBe(once);
                },
            ),
            { numRuns: 20, seed: 20_261_130 },
        );
    });
});

describe("toCapitalCase with a locale", () => {
    it("uses the locale when converting", () => {
        expect(toCapitalCase({ value: "hello world", locale: "en" })).toBe(
            "Hello World",
        );
    });
});
