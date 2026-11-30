import { describe, expect, it } from "vitest";
import { isLatLong } from "./is-lat-long.js";
describe("isLatLong", () => {
    it("checks the ranges", () => {
        expect(isLatLong("12.5, 77.5")).toBe(true);
        expect(isLatLong("91, 0")).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isLatLong(null as never)).toBe(false);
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
        expect(isLatLong(input)).toEqual(expected);
    });
});
