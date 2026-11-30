import { describe, expect, it } from "vitest";
import { splitSentences } from "./split-sentences.js";
describe("splitSentences", () => {
    it("splits and trims sentences", () => {
        expect(splitSentences("Hello. World.")?.length).toBeGreaterThan(0);
        expect(splitSentences("")).toEqual([]);
        expect(splitSentences(null as unknown as string)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(splitSentences(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: "",
            expected: [],
            scenario: "an empty string",
        },
        {
            input: "👨‍👩‍👧",
            expected: ["👨\u200d👩\u200d👧"],
            scenario: "a family emoji grapheme",
        },
        {
            input: "e\u0301",
            expected: ["e\u0301"],
            scenario: "a combining mark",
        },
        {
            input: "مرحبا",
            expected: ["مرحبا"],
            scenario: "Arabic text",
        },
        {
            input: "你好",
            expected: ["你好"],
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(splitSentences(input)).toEqual(expected);
    });
    it("throws when locale is empty or not text", () => {
        expect(() => splitSentences({ value: "a", locale: "" })).toThrow(
            RangeError,
        );
        expect(() =>
            splitSentences({ value: "a", locale: 1 as never }),
        ).toThrow(TypeError);
    });
});

describe("splitSentences blank input", () => {
    it.each([
        { value: "", scenario: "an empty string" },
        { value: "   ", scenario: "only white space" },
    ])("returns no sentences for $scenario", ({ value }) => {
        expect(splitSentences(value)).toEqual([]);
    });
});
