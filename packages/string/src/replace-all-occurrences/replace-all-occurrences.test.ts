import { describe, expect, it } from "vitest";
import { replaceAllOccurrences } from "./replace-all-occurrences.js";
describe("replaceAllOccurrences", () => {
    it("replaces literally and restores lastIndex", () => {
        expect(
            replaceAllOccurrences({
                value: "a-a",
                pattern: "-",
                replacement: "_",
            }),
        ).toBe("a_a");
        expect(
            replaceAllOccurrences({
                value: "a$b",
                pattern: "$",
                replacement: "x",
            }),
        ).toBe("axb");
        expect(
            replaceAllOccurrences({
                value: "ab",
                pattern: "",
                replacement: "x",
            }),
        ).toBe("ab");
        expect(
            replaceAllOccurrences({
                value: "a",
                pattern: "a",
                replacement: "$&",
            }),
        ).toBe("$&");
        const expression = /a/g;
        expression.lastIndex = 1;
        expect(
            replaceAllOccurrences({
                value: "aba",
                pattern: expression,
                replacement: "c",
            }),
        ).toBe("cbc");
        expect(expression.lastIndex).toBe(1);
        expect(
            replaceAllOccurrences({
                value: 1 as unknown as string,
                pattern: "a",
                replacement: "b",
            }),
        ).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(replaceAllOccurrences(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: {
                value: "",
                pattern: "-",
                replacement: "_",
            },
            expected: "",
            scenario: "an empty string",
        },
        {
            input: {
                value: "👨‍👩‍👧",
                pattern: "-",
                replacement: "_",
            },
            expected: "👨\u200d👩\u200d👧",
            scenario: "a family emoji grapheme",
        },
        {
            input: {
                value: "e\u0301",
                pattern: "-",
                replacement: "_",
            },
            expected: "e\u0301",
            scenario: "a combining mark",
        },
        {
            input: {
                value: "مرحبا",
                pattern: "-",
                replacement: "_",
            },
            expected: "مرحبا",
            scenario: "Arabic text",
        },
        {
            input: {
                value: "你好",
                pattern: "-",
                replacement: "_",
            },
            expected: "你好",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(replaceAllOccurrences(input)).toEqual(expected);
    });
});

describe("replaceAllOccurrences patterns", () => {
    it.each([
        {
            pattern: /a/,
            expected: "xbxb",
            scenario: "a pattern without the global flag",
        },
        {
            pattern: /a/g,
            expected: "xbxb",
            scenario: "a pattern with the global flag",
        },
    ])("replaces every match for $scenario", ({ pattern, expected }) => {
        expect(
            replaceAllOccurrences({ value: "abab", pattern, replacement: "x" }),
        ).toBe(expected);
    });

    it("throws a TypeError when the pattern is neither a string nor a RegExp", () => {
        expect(() =>
            replaceAllOccurrences({
                value: "abab",
                pattern: 5 as never,
                replacement: "x",
            }),
        ).toThrow(TypeError);
    });
});
