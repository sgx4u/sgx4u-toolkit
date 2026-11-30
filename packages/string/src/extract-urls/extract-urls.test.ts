import { describe, expect, it } from "vitest";
import { extractURLs } from "./extract-urls.js";
describe("extractURLs", () => {
    it("finds http URLs", () => {
        expect(extractURLs("see https://example.com.")).toEqual([
            "https://example.com",
        ]);
        expect(extractURLs("none")).toEqual([]);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(extractURLs(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: "",
            expected: [],
            scenario: "an empty string",
        },
        {
            input: "👨‍👩‍👧",
            expected: [],
            scenario: "a family emoji grapheme",
        },
        {
            input: "e\u0301",
            expected: [],
            scenario: "a combining mark",
        },
        {
            input: "مرحبا",
            expected: [],
            scenario: "Arabic text",
        },
        {
            input: "你好",
            expected: [],
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(extractURLs(input)).toEqual(expected);
    });
});

describe("extractURLs trailing punctuation", () => {
    it.each([
        {
            value: "see https://example.com/a.",
            expected: ["https://example.com/a"],
            scenario: "a sentence period",
        },
        {
            value: "(https://example.com/a)",
            expected: ["https://example.com/a"],
            scenario: "a closing parenthesis",
        },
        {
            value: "https://example.com/a..",
            expected: ["https://example.com/a"],
            scenario: "several trailing periods",
        },
        {
            value: "https://foo, and",
            expected: [],
            scenario: "punctuation after an invalid host",
        },
        {
            value: "https://example.com:",
            expected: ["https://example.com"],
            scenario: "a trailing colon",
        },
        { value: "https://", expected: [], scenario: "only the scheme" },
    ])("handles $scenario", ({ value, expected }) => {
        expect(extractURLs(value)).toEqual(expected);
    });
});
