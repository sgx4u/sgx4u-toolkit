import { describe, expect, it } from "vitest";
import { isEAN } from "./is-ean.js";
describe("isEAN", () => {
    it("checks EAN-13", () => {
        expect(isEAN("4006381333931")).toBe(true);
        expect(isEAN("4006381333932")).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isEAN(null as never)).toBe(false);
    });
    it.each([
        {
            input: "",
            expected: false,
            scenario: "an empty string",
        },
        {
            input: "👨‍👩‍👧",
            expected: false,
            scenario: "a family emoji grapheme",
        },
        {
            input: "e\u0301",
            expected: false,
            scenario: "a combining mark",
        },
        {
            input: "مرحبا",
            expected: false,
            scenario: "Arabic text",
        },
        {
            input: "你好",
            expected: false,
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(isEAN(input)).toEqual(expected);
    });
});

describe("isEAN length", () => {
    it("rejects a number that is not 8 or 13 digits long", () => {
        expect(isEAN("12345")).toBe(false);
    });
});
