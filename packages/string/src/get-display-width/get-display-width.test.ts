import { describe, expect, it } from "vitest";
import { getDisplayWidth } from "./get-display-width.js";

describe("getDisplayWidth", () => {
    it("measures columns and ignores ANSI by default", () => {
        expect(getDisplayWidth({ value: "a" })).toBe(1);
        expect(getDisplayWidth({ value: "あ" })).toBe(2);
        expect(getDisplayWidth({ value: "Ａ" })).toBe(2);
        expect(getDisplayWidth({ value: "ｱ" })).toBe(1);
        expect(getDisplayWidth({ value: "👨‍👩‍👧‍👦" })).toBe(2);
        expect(getDisplayWidth({ value: "👨‍👩‍👧‍👧" })).toBe(2);
        expect(getDisplayWidth({ value: "🇺🇸" })).toBe(2);
        expect(getDisplayWidth({ value: "e\u0301" })).toBe(1);
        expect(getDisplayWidth({ value: "\t" })).toBe(0);
        expect(getDisplayWidth({ value: "§" })).toBe(1);
        expect(getDisplayWidth({ value: "\u001b[31mred\u001b[0m" })).toBe(3);
        expect(
            getDisplayWidth({
                value: "\u001b[31mred\u001b[0m",
                countAnsiEscapeCodes: true,
            }),
        ).toBeGreaterThan(3);
        expect(
            getDisplayWidth({ value: 1 as unknown as string }),
        ).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(getDisplayWidth(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: { value: "" },
            expected: 0,
            scenario: "an empty string",
        },
        {
            input: { value: "👨‍👩‍👧" },
            expected: 2,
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
            expected: 4,
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(getDisplayWidth(input)).toEqual(expected);
    });
});

describe("getDisplayWidth with ANSI escape codes", () => {
    const escape = "\u001b";

    it.each([
        {
            value: `${escape}[31mred${escape}[0m`,
            countAnsiEscapeCodes: false,
            expected: 3,
            scenario: "escapes that are skipped",
        },
        {
            value: `${escape}[31mred${escape}[0m`,
            countAnsiEscapeCodes: true,
            expected: 12,
            scenario: "escapes that are counted",
        },
        {
            value: `${escape}zab`,
            countAnsiEscapeCodes: false,
            expected: 3,
            scenario: "an escape that starts no sequence",
        },
        {
            value: `a${escape}[31m`,
            countAnsiEscapeCodes: true,
            expected: 6,
            scenario: "text followed by an escape",
        },
        {
            value: `${escape}[31mあ`,
            countAnsiEscapeCodes: true,
            expected: 7,
            scenario: "an escape followed by a wide character",
        },
    ])("measures $scenario", ({ value, countAnsiEscapeCodes, expected }) => {
        expect(getDisplayWidth({ value, countAnsiEscapeCodes })).toBe(expected);
    });
});

describe("getDisplayWidth wide characters", () => {
    it.each([
        { value: "あ", expected: 2, scenario: "a full-width character" },
        { value: "👨‍👩‍👧‍👦", expected: 2, scenario: "a family emoji sequence" },
    ])("measures $scenario as $expected columns", ({ value, expected }) => {
        expect(getDisplayWidth({ value, countAnsiEscapeCodes: false })).toBe(
            expected,
        );
    });
});
