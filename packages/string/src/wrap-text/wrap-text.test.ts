import { describe, expect, it } from "vitest";
import { wrapText } from "./wrap-text.js";
describe("wrapText", () => {
    it("wraps on spaces", () => {
        expect(wrapText({ value: "hello world", maximumWidth: 8 })).toBe(
            "hello\nworld",
        );
        expect(wrapText({ value: "hi", maximumWidth: 10 })).toBe("hi");
        expect(() => wrapText({ value: "a", maximumWidth: 0 })).toThrow(
            RangeError,
        );
        expect(
            wrapText({ value: 1 as unknown as string, maximumWidth: 4 }),
        ).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(wrapText(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: { value: "", maximumWidth: 8 },
            expected: "",
            scenario: "an empty string",
        },
        {
            input: { value: "👨‍👩‍👧", maximumWidth: 8 },
            expected: "👨\u200d👩\u200d👧",
            scenario: "a family emoji grapheme",
        },
        {
            input: { value: "e\u0301", maximumWidth: 8 },
            expected: "e\u0301",
            scenario: "a combining mark",
        },
        {
            input: { value: "مرحبا", maximumWidth: 8 },
            expected: "مرحبا",
            scenario: "Arabic text",
        },
        {
            input: { value: "你好", maximumWidth: 8 },
            expected: "你好",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(wrapText(input)).toEqual(expected);
    });
});

describe("wrapText long words after other text", () => {
    it.each([
        {
            value: "abc verylongword",
            maximumWidth: 5,
            expected: "abc\nveryl\nongwo\nrd",
            scenario: "a long word that follows a short word",
        },
        {
            value: "verylongword abc",
            maximumWidth: 5,
            expected: "veryl\nongwo\nrd\nabc",
            scenario: "a long word that starts the text",
        },
        {
            value: "  verylongword",
            maximumWidth: 5,
            expected: "veryl\nongwo\nrd",
            scenario: "a long word that follows only white space",
        },
        {
            value: "ab   cd",
            maximumWidth: 4,
            expected: "ab\ncd",
            scenario: "white space that no longer fits",
        },
    ])("wraps $scenario", ({ value, maximumWidth, expected }) => {
        expect(wrapText({ value, maximumWidth })).toBe(expected);
    });

    it("keeps a long word whole when breaking is off", () => {
        expect(
            wrapText({
                value: "abc verylongword",
                maximumWidth: 5,
                breakLongWords: false,
            }),
        ).toBe("abc\nverylongword");
    });
});

describe("wrapText indent, long words, and invalid input", () => {
    it("wraps after normalizing CRLF line breaks and keeps the indent", () => {
        expect(
            wrapText({
                value: "hello world\r\nnext",
                maximumWidth: 5,
                indent: " ",
                breakLongWords: true,
            }),
        ).toBe(" hell\n o\n worl\n d\n next");
    });

    it("keeps a word longer than the width on one line when breaking is off", () => {
        expect(
            wrapText({
                value: "supercalifragilistic",
                maximumWidth: 4,
                breakLongWords: false,
            }),
        ).toBe("supercalifragilistic");
    });

    it("returns undefined for a non-string value", () => {
        expect(
            wrapText({ value: 1 as never, maximumWidth: 4 }),
        ).toBeUndefined();
    });
});
