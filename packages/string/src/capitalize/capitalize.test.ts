import { describe, expect, it } from "vitest";
import { capitalize } from "./capitalize.js";

describe("capitalize", () => {
    it("changes the first grapheme", () => {
        expect(capitalize("hello")).toBe("Hello");
        expect(capitalize("ÉCLAIR")).toBe("Éclair");
        expect(capitalize({ value: "hELLO", restToLowerCase: false })).toBe(
            "HELLO",
        );
        expect(capitalize({ value: "istanbul", locale: "tr-TR" })).toBe(
            "İstanbul",
        );
        expect(capitalize("")).toBe("");
        expect(capitalize(null as unknown as string)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(capitalize(null as never)).toBeUndefined();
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
        expect(capitalize(input)).toEqual(expected);
    });
    it("throws when locale is empty or not text", () => {
        expect(() => capitalize({ value: "a", locale: "" })).toThrow(
            RangeError,
        );
        expect(() => capitalize({ value: "a", locale: 1 as never })).toThrow(
            TypeError,
        );
    });
});
