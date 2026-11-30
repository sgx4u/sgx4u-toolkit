import { describe, expect, it } from "vitest";
import { countLines } from "./count-lines.js";
describe("countLines", () => {
    it("counts lines", () => {
        expect(countLines("a\nb")).toBe(2);
        expect(countLines({ value: "a\n\nb", omitEmpty: true })).toBe(2);
        expect(countLines(null as unknown as string)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(countLines(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: "",
            expected: 1,
            scenario: "an empty string",
        },
        {
            input: "👨‍👩‍👧",
            expected: 1,
            scenario: "a family emoji grapheme",
        },
        {
            input: "e\u0301",
            expected: 1,
            scenario: "a combining mark",
        },
        {
            input: "مرحبا",
            expected: 1,
            scenario: "Arabic text",
        },
        {
            input: "你好",
            expected: 1,
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(countLines(input)).toEqual(expected);
    });
});
