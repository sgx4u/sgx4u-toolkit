import { describe, expect, it } from "vitest";
import { reverseString } from "./reverse-string.js";
describe("reverseString", () => {
    it("reverses graphemes", () => {
        expect(reverseString("ab")).toBe("ba");
        expect(reverseString("a😀b")).toBe("b😀a");
        expect(reverseString("")).toBe("");
        expect(reverseString(null as unknown as string)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(reverseString(null as never)).toBeUndefined();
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
            expected: "ابحرم",
            scenario: "Arabic text",
        },
        {
            input: "你好",
            expected: "好你",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(reverseString(input)).toEqual(expected);
    });
    it("throws when unit is unknown", () => {
        expect(() =>
            reverseString({ value: "a", unit: "nope" as never }),
        ).toThrow(RangeError);
    });
});
