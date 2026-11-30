import { describe, expect, it } from "vitest";
import { isBase32 } from "./is-base32.js";
describe("isBase32", () => {
    it("accepts the alphabet", () => {
        expect(isBase32("MZXW6===")).toBe(true);
        expect(isBase32("018")).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isBase32(null as never)).toBe(false);
    });
    it.each([
        {
            input: "",
            expected: true,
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
        expect(isBase32(input)).toEqual(expected);
    });
});

describe("isBase32 padding", () => {
    it.each([
        {
            value: "ME======",
            expected: true,
            scenario: "one byte with six pad characters",
        },
        {
            value: "MFRA====",
            expected: true,
            scenario: "two bytes with four pad characters",
        },
        {
            value: "MFRGG===",
            expected: true,
            scenario: "three bytes with three pad characters",
        },
        {
            value: "MFRGGZA=",
            expected: true,
            scenario: "four bytes with one pad character",
        },
        {
            value: "ABC=====",
            expected: false,
            scenario: "three body characters, which no byte count produces",
        },
        {
            value: "ABCDEF==",
            expected: false,
            scenario: "six body characters, which no byte count produces",
        },
        {
            value: "MZXW6=",
            expected: false,
            scenario: "padding that does not fill the block",
        },
        {
            value: "MZXW6=A",
            expected: false,
            scenario: "a body character after padding",
        },
        {
            value: "MZXW6=======",
            expected: false,
            scenario: "more than six pad characters",
        },
        {
            value: "MZXW6YQ",
            expected: true,
            scenario: "seven characters without padding",
        },
        {
            value: "MZX",
            expected: false,
            scenario: "three characters without padding",
        },
    ])("returns $expected for $scenario", ({ value, expected }) => {
        expect(isBase32(value)).toBe(expected);
    });
});

describe("isBase32 alphabet", () => {
    it.each([
        {
            input: "MFRGG",
            expected: true,
            scenario: "letters in the base32 alphabet",
        },
        {
            input: "!!!!",
            expected: false,
            scenario: "characters outside the alphabet",
        },
    ])("returns $expected for $scenario", ({ input, expected }) => {
        expect(isBase32(input as never)).toBe(expected);
    });
});
