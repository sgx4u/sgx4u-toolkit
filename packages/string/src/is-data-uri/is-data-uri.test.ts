import { describe, expect, it } from "vitest";
import { isDataURI } from "./is-data-uri.js";
describe("isDataURI", () => {
    it("accepts a data URI", () => {
        expect(isDataURI("data:text/plain,hi")).toBe(true);
        expect(isDataURI("https://x")).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isDataURI(null as never)).toBe(false);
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
        expect(isDataURI(input)).toEqual(expected);
    });
});

describe("isDataURI header rules", () => {
    it.each([
        { value: "data:text/plain", expected: false, scenario: "no comma" },
        {
            value: "data:notamime,abc",
            expected: false,
            scenario: "an invalid media type",
        },
        {
            value: "data:text/plain;base64;charset=utf-8,YQ==",
            expected: false,
            scenario: "base64 before another parameter",
        },
        {
            value: "data:text/plain;charset,abc",
            expected: false,
            scenario: "a parameter with no value",
        },
        {
            value: "data:text/plain;base64,YQ==",
            expected: true,
            scenario: "base64 with a valid payload",
        },
        {
            value: "data:text/plain;base64,Y===",
            expected: false,
            scenario: "base64 with an invalid payload",
        },
        {
            value: "data:;charset=utf-8,abc",
            expected: true,
            scenario: "parameters without a media type",
        },
        {
            value: "data:;base64,YQ==",
            expected: true,
            scenario: "base64 without a media type",
        },
        {
            value: "data:text/plain;charset=utf-8,abc",
            expected: true,
            scenario: "a media type with a parameter",
        },
        { value: "data:,abc", expected: true, scenario: "an empty header" },
    ])("returns $expected for $scenario", ({ value, expected }) => {
        expect(isDataURI(value)).toBe(expected);
    });
});

describe("isDataURI forms", () => {
    it.each([
        {
            input: "data:text/plain,hi",
            expected: true,
            scenario: "plain text data",
        },
        {
            input: "data:text/plain;base64,YQ==",
            expected: true,
            scenario: "base64 data",
        },
        {
            input: "data:,",
            expected: true,
            scenario: "an empty media type and body",
        },
        {
            input: "http://example.com",
            expected: false,
            scenario: "a web address",
        },
        { input: 1, expected: false, scenario: "a number" },
    ])("returns $expected for $scenario", ({ input, expected }) => {
        expect(isDataURI(input as never)).toBe(expected);
    });
});
