import { describe, expect, it } from "vitest";
import { isBIC } from "./is-bic.js";
describe("isBIC", () => {
    it("accepts 8 or 11 characters", () => {
        expect(isBIC("DEUTDEFF")).toBe(true);
        expect(isBIC("DEUTDEFF500")).toBe(true);
        expect(isBIC("nope")).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isBIC(null as never)).toBe(false);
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
        expect(isBIC(input)).toEqual(expected);
    });
});
