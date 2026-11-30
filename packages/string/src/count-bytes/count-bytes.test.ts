import { describe, expect, it } from "vitest";
import { countBytes } from "./count-bytes.js";

describe("countBytes", () => {
    it("counts UTF-8 bytes", () => {
        expect(countBytes("")).toBe(0);
        expect(countBytes("a")).toBe(1);
        expect(countBytes("é")).toBe(2);
        expect(countBytes("😀")).toBe(4);
        expect(countBytes(null)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(countBytes(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: "",
            expected: 0,
            scenario: "an empty string",
        },
        {
            input: "👨‍👩‍👧",
            expected: 18,
            scenario: "a family emoji grapheme",
        },
        {
            input: "e\u0301",
            expected: 3,
            scenario: "a combining mark",
        },
        {
            input: "مرحبا",
            expected: 10,
            scenario: "Arabic text",
        },
        {
            input: "你好",
            expected: 6,
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(countBytes(input)).toEqual(expected);
    });
});
