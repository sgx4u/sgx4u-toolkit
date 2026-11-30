import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { toCamelCase } from "./to-camel-case.js";

describe("toCamelCase", () => {
    it("converts words to camel case", () => {
        expect(toCamelCase("foo bar")).toBe("fooBar");
        expect(toCamelCase("fooBar")).toBe("fooBar");
        expect(toCamelCase("XMLHttpRequest")).toBe("xmlHttpRequest");
        expect(toCamelCase("userID")).toBe("userId");
        expect(toCamelCase("__typename")).toBe("typename");
        expect(toCamelCase("version2Beta")).toBe("version2Beta");
        expect(toCamelCase("")).toBe("");
        expect(toCamelCase(null as never)).toBeUndefined();
        expect(toCamelCase(new String("a") as never)).toBeUndefined();
    });

    it("keeps acronyms and merges digits when asked", () => {
        expect(
            toCamelCase({
                value: "userID",
                keepConsecutiveUppercase: true,
            }),
        ).toBe("userID");
        expect(
            toCamelCase({
                value: "foo-BAR",
                keepConsecutiveUppercase: true,
            }),
        ).toBe("fooBAR");
        expect(
            toCamelCase({
                value: "XMLHttpRequest",
                keepConsecutiveUppercase: true,
            }),
        ).toBe("xmlHttpRequest");
        expect(
            toCamelCase({
                value: "V1.2",
                mergeAmbiguousCharacters: true,
            }),
        ).toBe("v12");
        expect(toCamelCase({ value: "I", locale: "tr-TR" })).toBe("ı");
    });

    it("rejects a bad option", () => {
        expect(() => toCamelCase({ value: "a", locale: "" })).toThrow(
            RangeError,
        );
        expect(() =>
            toCamelCase({ value: "a", locale: 1 as unknown as string }),
        ).toThrow(TypeError);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(toCamelCase(null as never)).toBeUndefined();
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
        expect(toCamelCase(input)).toEqual(expected);
    });
    it("throws when locale is empty or not text", () => {
        expect(() => toCamelCase({ value: "a", locale: "" })).toThrow(
            RangeError,
        );
        expect(() => toCamelCase({ value: "a", locale: 1 as never })).toThrow(
            TypeError,
        );
    });
    it("round-trips through snake case for words of two or more letters", () => {
        fc.assert(
            fc.property(
                fc.array(
                    fc.string({
                        unit: fc.constantFrom(..."abc"),
                        minLength: 2,
                        maxLength: 4,
                    }),
                    { minLength: 1, maxLength: 4 },
                ),
                (words) => {
                    const camel = toCamelCase(words.join(" "));
                    if (typeof camel !== "string") {
                        throw new Error("expected a string");
                    }
                    const snake = camel.replace(
                        /[A-Z]/gu,
                        (letter) => `_${letter.toLowerCase()}`,
                    );
                    expect(toCamelCase(snake)).toBe(camel);
                },
            ),
            { numRuns: 20, seed: 20_261_130 },
        );
    });
});

describe("toCamelCase consecutive uppercase and ambiguous characters", () => {
    it.each([
        {
            options: { value: "userID", keepConsecutiveUppercase: false },
            expected: "userId",
            scenario: "lowercasing a trailing acronym by default",
        },
        {
            options: { value: "userID", keepConsecutiveUppercase: true },
            expected: "userID",
            scenario: "keeping a trailing acronym when asked",
        },
        {
            options: { value: "V1.2", mergeAmbiguousCharacters: true },
            expected: "v12",
            scenario: "merging digits around a dot when asked",
        },
    ])("converts $scenario", ({ options, expected }) => {
        expect(toCamelCase(options)).toBe(expected);
    });
});
