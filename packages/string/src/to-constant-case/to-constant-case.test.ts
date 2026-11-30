import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { toConstantCase } from "./to-constant-case.js";

describe("toConstantCase", () => {
    it("converts separators and camel boundaries", () => {
        expect(toConstantCase("foo bar")).toBe("FOO_BAR");
        expect(toConstantCase("fooBar")).toBe("FOO_BAR");
        expect(toConstantCase("XMLHttpRequest")).toBe("XML_HTTP_REQUEST");
        expect(toConstantCase("")).toBe("");
        expect(toConstantCase(null as never)).toBeUndefined();
    });

    it("honors consecutive uppercase and merged digits", () => {
        expect(toConstantCase("userID")).toBe("USER_ID");
        expect(
            toConstantCase({
                value: "userID",
                keepConsecutiveUppercase: true,
            }),
        ).toBe("USER_ID");
        expect(
            toConstantCase({ value: "V1.2", mergeAmbiguousCharacters: true }),
        ).toBe("V12");
    });

    it("rejects a bad locale", () => {
        expect(() => toConstantCase({ value: "a", locale: "" })).toThrow(
            RangeError,
        );
        expect(() =>
            toConstantCase({ value: "a", locale: 1 as unknown as string }),
        ).toThrow(TypeError);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(toConstantCase(null as never)).toBeUndefined();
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
        expect(toConstantCase(input)).toEqual(expected);
    });
    it("throws when locale is empty or not text", () => {
        expect(() => toConstantCase({ value: "a", locale: "" })).toThrow(
            RangeError,
        );
        expect(() =>
            toConstantCase({ value: "a", locale: 1 as never }),
        ).toThrow(TypeError);
    });
    it("is idempotent for a safe alphabet", () => {
        fc.assert(
            fc.property(
                fc.string({
                    unit: fc.constantFrom(..."abc -_"),
                    maxLength: 24,
                }),
                (value) => {
                    const once = toConstantCase(value);
                    if (typeof once !== "string") {
                        throw new Error("expected a string");
                    }
                    expect(toConstantCase(once)).toBe(once);
                },
            ),
            { numRuns: 20, seed: 20_261_130 },
        );
    });
});
