import { describe, expect, it } from "vitest";
import { isULID } from "./is-ulid.js";
describe("isULID", () => {
    it("checks length and alphabet", () => {
        expect(isULID("01ARZ3NDEKTSV4RRFFQ69G5FAV")).toBe(true);
        expect(isULID("01ARZ3NDEKTSV4RRFFQ69G5FAI")).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isULID(null as never)).toBe(false);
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
        expect(isULID(input)).toEqual(expected);
    });
});
