import { describe, expect, it } from "vitest";
import { isISBN } from "./is-isbn.js";
describe("isISBN", () => {
    it("checks ISBN-10 and ISBN-13", () => {
        expect(isISBN("0-306-40615-2")).toBe(true);
        expect(isISBN("978-0-306-40615-7")).toBe(true);
        expect(isISBN("0-306-40615-3")).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isISBN(null as never)).toBe(false);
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
        expect(isISBN(input)).toEqual(expected);
    });
});

describe("isISBN check digit X", () => {
    it.each([
        { value: "080442957X", scenario: "an uppercase X" },
        { value: "080442957x", scenario: "a lowercase x" },
    ])("accepts an ISBN-10 ending in $scenario", ({ value }) => {
        expect(isISBN(value)).toBe(true);
    });
});
