import { describe, expect, it } from "vitest";
import { toWellFormedString } from "./to-well-formed-string.js";

describe("toWellFormedString", () => {
    it("replaces a lone surrogate and keeps valid text", () => {
        expect(toWellFormedString("ok")).toBe("ok");
        expect(toWellFormedString("\uD800")?.isWellFormed()).toBe(true);
        expect(toWellFormedString(null)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(toWellFormedString(null as never)).toBeUndefined();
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
        expect(toWellFormedString(input)).toEqual(expected);
    });
});
