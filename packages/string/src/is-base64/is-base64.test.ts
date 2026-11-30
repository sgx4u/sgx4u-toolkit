import { describe, expect, it } from "vitest";
import { isBase64 } from "./is-base64.js";
describe("isBase64", () => {
    it("accepts padded text", () => {
        expect(isBase64("YQ==")).toBe(true);
        expect(isBase64("$$$")).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isBase64(null as never)).toBe(false);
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
        expect(isBase64(input)).toEqual(expected);
    });
});

describe("isBase64 length and padding rules", () => {
    it.each([
        {
            value: "AAAAA",
            options: {},
            expected: false,
            scenario: "a length that leaves one character",
        },
        {
            value: "YQ",
            options: { padding: "optional" },
            expected: true,
            scenario: "missing padding when optional",
        },
        {
            value: "YQ",
            options: { padding: "required" },
            expected: false,
            scenario: "missing padding when required",
        },
        {
            value: "YWJj",
            options: { padding: "required" },
            expected: true,
            scenario: "a full block when padding is required",
        },
        {
            value: "YQ=",
            options: {},
            expected: false,
            scenario: "padding that does not fill the block",
        },
        {
            value: "YQ=A",
            options: {},
            expected: false,
            scenario: "a body character after padding",
        },
        {
            value: "Y===",
            options: {},
            expected: false,
            scenario: "more than two pad characters",
        },
        {
            value: "YWI=",
            options: {},
            expected: true,
            scenario: "one pad character",
        },
    ])("returns $expected for $scenario", ({ value, options, expected }) => {
        expect(isBase64({ value, ...options } as never)).toBe(expected);
    });
});
