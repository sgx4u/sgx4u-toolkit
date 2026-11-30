import { describe, expect, it } from "vitest";
import type { StringUnitType } from "../types/string-unit.type.js";
import { getStringLength } from "./get-string-length.js";

describe("getStringLength", () => {
    it("counts graphemes, code points, and code units", () => {
        expect(getStringLength({ value: "" })).toBe(0);
        expect(getStringLength({ value: "a😀" })).toBe(2);
        expect(getStringLength({ value: "👨‍👩‍👧‍👦" })).toBe(1);
        expect(getStringLength({ value: "👨‍👩‍👧‍👦", unit: "codePoint" })).toBe(7);
        expect(getStringLength({ value: "🇺🇸" })).toBe(1);
        expect(getStringLength({ value: "👍🏽" })).toBe(1);
        expect(getStringLength({ value: "e\u0301" })).toBe(1);
        expect(getStringLength({ value: "e\u0301", unit: "codePoint" })).toBe(
            2,
        );
        expect(getStringLength({ value: "😀", unit: "codeUnit" })).toBe(2);
        expect(getStringLength({ value: "가" })).toBe(1);
        expect(getStringLength({ value: "क्ष" })).toBe(1);
        expect(getStringLength({ value: " " })).toBe(1);
        expect(getStringLength({ value: "ก\u0E49", locale: "th-TH" })).toBe(1);
        expect(
            getStringLength({ value: 1 as unknown as string }),
        ).toBeUndefined();
    });

    it("rejects an unknown unit", () => {
        expect(() =>
            getStringLength({ value: "a", unit: "chars" as StringUnitType }),
        ).toThrow(RangeError);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(getStringLength(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: { value: "" },
            expected: 0,
            scenario: "an empty string",
        },
        {
            input: { value: "👨‍👩‍👧" },
            expected: 1,
            scenario: "a family emoji grapheme",
        },
        {
            input: { value: "e\u0301" },
            expected: 1,
            scenario: "a combining mark",
        },
        {
            input: { value: "مرحبا" },
            expected: 5,
            scenario: "Arabic text",
        },
        {
            input: { value: "你好" },
            expected: 2,
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(getStringLength(input)).toEqual(expected);
    });
    it("throws when unit is unknown", () => {
        expect(() =>
            getStringLength({ value: "a😀", unit: "nope" as never }),
        ).toThrow(RangeError);
    });
});

describe("getStringLength locale list", () => {
    it("counts graphemes using a list of locales", () => {
        expect(
            getStringLength({
                value: "ab",
                unit: "grapheme",
                locale: ["en", "fr"],
            }),
        ).toBe(2);
    });
});
