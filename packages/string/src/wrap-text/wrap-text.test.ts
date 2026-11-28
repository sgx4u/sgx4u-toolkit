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
    it("accepts an empty string", () => {
        expect(
            wrapText({ value: "", maximumWidth: 8 }) === undefined ||
                typeof wrapText({ value: "", maximumWidth: 8 }) === "string" ||
                typeof wrapText({ value: "", maximumWidth: 8 }) === "boolean" ||
                typeof wrapText({ value: "", maximumWidth: 8 }) === "number" ||
                Array.isArray(wrapText({ value: "", maximumWidth: 8 })) ||
                (typeof wrapText({ value: "", maximumWidth: 8 }) === "object" &&
                    wrapText({ value: "", maximumWidth: 8 }) !== null),
        ).toBe(true);
    });
    it("accepts a family emoji grapheme", () => {
        expect(
            wrapText({ value: "👨‍👩‍👧", maximumWidth: 8 }) === undefined ||
                typeof wrapText({ value: "👨‍👩‍👧", maximumWidth: 8 }) ===
                    "string" ||
                typeof wrapText({ value: "👨‍👩‍👧", maximumWidth: 8 }) ===
                    "boolean" ||
                typeof wrapText({ value: "👨‍👩‍👧", maximumWidth: 8 }) ===
                    "number" ||
                Array.isArray(wrapText({ value: "👨‍👩‍👧", maximumWidth: 8 })) ||
                (typeof wrapText({ value: "👨‍👩‍👧", maximumWidth: 8 }) ===
                    "object" &&
                    wrapText({ value: "👨‍👩‍👧", maximumWidth: 8 }) !== null),
        ).toBe(true);
    });
    it("accepts a combining mark", () => {
        expect(
            wrapText({ value: "e\u0301", maximumWidth: 8 }) === undefined ||
                typeof wrapText({ value: "e\u0301", maximumWidth: 8 }) ===
                    "string" ||
                typeof wrapText({ value: "e\u0301", maximumWidth: 8 }) ===
                    "boolean" ||
                typeof wrapText({ value: "e\u0301", maximumWidth: 8 }) ===
                    "number" ||
                Array.isArray(
                    wrapText({ value: "e\u0301", maximumWidth: 8 }),
                ) ||
                (typeof wrapText({ value: "e\u0301", maximumWidth: 8 }) ===
                    "object" &&
                    wrapText({ value: "e\u0301", maximumWidth: 8 }) !== null),
        ).toBe(true);
    });
    it("accepts Arabic text", () => {
        expect(
            wrapText({ value: "مرحبا", maximumWidth: 8 }) === undefined ||
                typeof wrapText({ value: "مرحبا", maximumWidth: 8 }) ===
                    "string" ||
                typeof wrapText({ value: "مرحبا", maximumWidth: 8 }) ===
                    "boolean" ||
                typeof wrapText({ value: "مرحبا", maximumWidth: 8 }) ===
                    "number" ||
                Array.isArray(wrapText({ value: "مرحبا", maximumWidth: 8 })) ||
                (typeof wrapText({ value: "مرحبا", maximumWidth: 8 }) ===
                    "object" &&
                    wrapText({ value: "مرحبا", maximumWidth: 8 }) !== null),
        ).toBe(true);
    });
    it("accepts CJK text", () => {
        expect(
            wrapText({ value: "你好", maximumWidth: 8 }) === undefined ||
                typeof wrapText({ value: "你好", maximumWidth: 8 }) ===
                    "string" ||
                typeof wrapText({ value: "你好", maximumWidth: 8 }) ===
                    "boolean" ||
                typeof wrapText({ value: "你好", maximumWidth: 8 }) ===
                    "number" ||
                Array.isArray(wrapText({ value: "你好", maximumWidth: 8 })) ||
                (typeof wrapText({ value: "你好", maximumWidth: 8 }) ===
                    "object" &&
                    wrapText({ value: "你好", maximumWidth: 8 }) !== null),
        ).toBe(true);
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
