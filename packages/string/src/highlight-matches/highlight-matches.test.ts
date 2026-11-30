import { describe, expect, it } from "vitest";
import { highlightMatches } from "./highlight-matches.js";

describe("highlightMatches", () => {
    it("escapes HTML and wraps non-overlapping matches", () => {
        expect(highlightMatches({ value: "Hello", query: "ell" })).toBe(
            "H<mark>ell</mark>o",
        );
        expect(highlightMatches({ value: "<b>", query: "b" })).toBe(
            "&lt;<mark>b</mark>&gt;",
        );
        expect(highlightMatches({ value: "Hello", query: "h" })).toBe(
            "<mark>H</mark>ello",
        );
        expect(
            highlightMatches({ value: "Hello", query: "h", ignoreCase: false }),
        ).toBe("Hello");
        expect(highlightMatches({ value: "a & b", query: "" })).toBe(
            "a &amp; b",
        );
        expect(highlightMatches({ value: "aaa", query: "aa" })).toBe(
            "<mark>aa</mark>a",
        );
        expect(highlightMatches(null as never)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(highlightMatches(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: { value: "", query: "ell" },
            expected: "",
            scenario: "an empty string",
        },
        {
            input: { value: "👨‍👩‍👧", query: "ell" },
            expected: "👨\u200d👩\u200d👧",
            scenario: "a family emoji grapheme",
        },
        {
            input: { value: "e\u0301", query: "ell" },
            expected: "e\u0301",
            scenario: "a combining mark",
        },
        {
            input: { value: "مرحبا", query: "ell" },
            expected: "مرحبا",
            scenario: "Arabic text",
        },
        {
            input: { value: "你好", query: "ell" },
            expected: "你好",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(highlightMatches(input)).toEqual(expected);
    });
});

describe("highlightMatches options", () => {
    it("escapes the text when no query is given", () => {
        expect(highlightMatches({ value: "a<b" })).toBe("a&lt;b");
    });

    it("leaves markup alone when escaping is off", () => {
        expect(
            highlightMatches({
                value: "a<b c",
                query: "c",
                escapeValue: false,
            }),
        ).toBe("a<b <mark>c</mark>");
    });
});
