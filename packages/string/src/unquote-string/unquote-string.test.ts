import { describe, expect, it } from "vitest";
import { quoteString } from "../quote-string/quote-string.js";
import { unquoteString } from "./unquote-string.js";

describe("unquoteString", () => {
    it("removes one matching pair and unescapes it", () => {
        expect(unquoteString('"a"')).toBe("a");
        expect(unquoteString("a")).toBe("a");
        expect(unquoteString("'ab'")).toBe("ab");
        expect(unquoteString("`ab`")).toBe("ab");
        expect(unquoteString('"a\\"b"')).toBe('a"b');
        expect(unquoteString('"a\\\\b"')).toBe("a\\b");
        expect(unquoteString({ value: "'a'", style: "single" })).toBe("a");
        expect(unquoteString({ value: "'a'", style: "double" })).toBe("'a'");
        const quoted = quoteString('a"b\\c');
        expect(unquoteString(quoted ?? "")).toBe('a"b\\c');
        expect(unquoteString(null as unknown as string)).toBeUndefined();
        expect(() =>
            unquoteString({ value: '"a"', style: "none" as "double" }),
        ).toThrow(RangeError);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(unquoteString(null as never)).toBeUndefined();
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
        expect(unquoteString(input)).toEqual(expected);
    });
});

describe("unquoteString escapes", () => {
    const backslash = "\u005c";

    it("keeps a backslash pair that is not an escaped backslash or quote", () => {
        expect(unquoteString(`"a${backslash}nb"`)).toBe(`a${backslash}nb`);
    });
});
