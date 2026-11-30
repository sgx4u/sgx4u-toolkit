import { describe, expect, it } from "vitest";
import { stripANSI } from "./strip-ansi.js";
describe("stripANSI", () => {
    it("removes a color sequence", () => {
        expect(stripANSI("\u001b[31mred\u001b[0m")).toBe("red");
        expect(stripANSI("plain")).toBe("plain");
        expect(stripANSI(null)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(stripANSI(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: "",
            expected: "",
            scenario: "an empty string",
        },
        {
            input: "👨‍👩‍👧",
            expected: "👨\u200d👩\u200d👧",
            scenario: "a family emoji grapheme",
        },
        {
            input: "e\u0301",
            expected: "e\u0301",
            scenario: "a combining mark",
        },
        {
            input: "مرحبا",
            expected: "مرحبا",
            scenario: "Arabic text",
        },
        {
            input: "你好",
            expected: "你好",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(stripANSI(input)).toEqual(expected);
    });
});

describe("stripANSI sequence shapes", () => {
    const escape = "\u001b";
    const bell = "\u0007";
    const backslash = "\u005c";

    it.each([
        {
            value: `a${escape}`,
            expected: "a",
            scenario: "an escape at the end, which is dropped",
        },
        {
            value: `${escape}zx`,
            expected: "zx",
            scenario:
                "an escape before a character that starts nothing, which is dropped",
        },
        {
            value: `${escape}[1;31mx`,
            expected: "x",
            scenario: "a control sequence with parameters",
        },
        {
            value: `${escape}[31`,
            expected: "[31",
            scenario:
                "a control sequence that is not finished, where only the escape is dropped",
        },
        {
            value: `${escape}[3\u0001mx`,
            expected: "[3\u0001mx",
            scenario:
                "a control sequence with an invalid byte, where only the escape is dropped",
        },
        {
            value: `${escape}[ qx`,
            expected: "x",
            scenario: "a control sequence with an intermediate byte",
        },
        {
            value: `${escape}]0;title${bell}x`,
            expected: "x",
            scenario: "an operating system command ended by a bell",
        },
        {
            value: `${escape}]0;title${escape}${backslash}x`,
            expected: "x",
            scenario:
                "an operating system command ended by a string terminator",
        },
        {
            value: `${escape}]0;ti${escape}tle${bell}x`,
            expected: "x",
            scenario: "an escape inside an operating system command",
        },
        {
            value: `${escape}]0;title`,
            expected: "]0;title",
            scenario: "an operating system command that is not finished",
        },
        {
            value: `${escape}Mx`,
            expected: "x",
            scenario: "a two character escape",
        },
        {
            value: `${escape}_x`,
            expected: "x",
            scenario: "a two character escape at the end of the range",
        },
        {
            value: `${escape}\u0020x`,
            expected: " x",
            scenario: "an escape before a space",
        },
    ])("handles $scenario", ({ value, expected }) => {
        expect(stripANSI(value)).toBe(expected);
    });
});
