import { describe, expect, it } from "vitest";
import { trimStart } from "./trim-start.js";

describe("trimStart", () => {
    it("trims one end", () => {
        expect(trimStart("  a  ")).not.toBe("  a  ");
        expect(trimStart("")).toBe("");
        expect(trimStart(1 as unknown as string)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(trimStart(null as never)).toBeUndefined();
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
        expect(trimStart(input)).toEqual(expected);
    });
});
