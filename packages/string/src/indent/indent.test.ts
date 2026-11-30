import { describe, expect, it } from "vitest";
import { indent } from "./indent.js";
describe("indent", () => {
    it("prefixes non-empty lines", () => {
        expect(indent({ value: "a\n\nb" })).toBe(" a\n\n b");
        expect(indent({ value: "a", count: 2, character: "." })).toBe("..a");
        expect(() => indent({ value: "a", count: -1 })).toThrow(RangeError);
        expect(indent({ value: 1 as unknown as string })).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(indent(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: { value: "" },
            expected: "",
            scenario: "an empty string",
        },
        {
            input: { value: "👨‍👩‍👧" },
            expected: " 👨\u200d👩\u200d👧",
            scenario: "a family emoji grapheme",
        },
        {
            input: { value: "e\u0301" },
            expected: " e\u0301",
            scenario: "a combining mark",
        },
        {
            input: { value: "مرحبا" },
            expected: " مرحبا",
            scenario: "Arabic text",
        },
        {
            input: { value: "你好" },
            expected: " 你好",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(indent(input)).toEqual(expected);
    });
    it("throws when count is negative", () => {
        expect(() => indent({ value: "a\nb", count: -1 })).toThrow(RangeError);
    });
});
