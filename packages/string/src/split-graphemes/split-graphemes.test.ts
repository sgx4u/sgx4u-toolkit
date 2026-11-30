import { describe, expect, it } from "vitest";
import { splitGraphemes } from "./split-graphemes.js";

describe("splitGraphemes", () => {
    it("keeps clusters together", () => {
        expect(splitGraphemes("")).toEqual([]);
        expect(splitGraphemes("a😀")).toEqual(["a", "😀"]);
        expect(splitGraphemes("👨‍👩‍👧‍👦")).toEqual(["👨‍👩‍👧‍👦"]);
        expect(splitGraphemes("🇺🇸")).toEqual(["🇺🇸"]);
        expect(splitGraphemes("👍🏽")).toEqual(["👍🏽"]);
        expect(splitGraphemes("e\u0301")).toEqual(["e\u0301"]);
        expect(splitGraphemes("가")).toEqual(["가"]);
        expect(splitGraphemes(" ")).toEqual([" "]);
        expect(splitGraphemes("क्ष")).toHaveLength(1);
        expect(splitGraphemes("\uD800")).toEqual(["\uD800"]);
        expect(splitGraphemes(null)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(splitGraphemes(null as never)).toBeUndefined();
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
            expected: ["م", "ر", "ح", "ب", "ا"],
            scenario: "Arabic text",
        },
        {
            input: "你好",
            expected: ["你", "好"],
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(splitGraphemes(input)).toEqual(expected);
    });
});
