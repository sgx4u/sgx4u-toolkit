import { describe, expect, it } from "vitest";
import { countSentences } from "./count-sentences.js";
describe("countSentences", () => {
    it("counts sentences", () => {
        expect(countSentences("Hello. World.")).toBeGreaterThan(0);
        expect(countSentences("")).toBe(0);
        expect(countSentences(null as unknown as string)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(countSentences(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: "",
            expected: 0,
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
        expect(countSentences(input)).toEqual(expected);
    });
});
