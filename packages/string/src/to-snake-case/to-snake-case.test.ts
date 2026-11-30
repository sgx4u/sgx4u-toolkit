import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { toSnakeCase } from "./to-snake-case.js";

describe("toSnakeCase", () => {
    it("separates words with underscores", () => {
        expect(toSnakeCase("foo bar")).toBe("foo_bar");
        expect(toSnakeCase("v1.2")).toBe("v_1_2");
        expect(toSnakeCase("version2Beta")).toBe("version_2_beta");
        expect(toSnakeCase("")).toBe("");
        expect(toSnakeCase(null as never)).toBeUndefined();
    });

    it("merges a letter and its digits when asked", () => {
        expect(
            toSnakeCase({ value: "v1.2", mergeAmbiguousCharacters: true }),
        ).toBe("v12");
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(toSnakeCase(null as never)).toBeUndefined();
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
        expect(toSnakeCase(input)).toEqual(expected);
    });
    it("throws when locale is empty or not text", () => {
        expect(() => toSnakeCase({ value: "a", locale: "" })).toThrow(
            RangeError,
        );
        expect(() => toSnakeCase({ value: "a", locale: 1 as never })).toThrow(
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
                    const once = toSnakeCase(value);
                    if (typeof once !== "string") {
                        throw new Error("expected a string");
                    }
                    expect(toSnakeCase(once)).toBe(once);
                },
            ),
            { numRuns: 20, seed: 20_261_130 },
        );
    });
});

describe("toSnakeCase digits", () => {
    it("splits digits around a dot into separate words", () => {
        expect(toSnakeCase("v1.2")).toBe("v_1_2");
    });
});
