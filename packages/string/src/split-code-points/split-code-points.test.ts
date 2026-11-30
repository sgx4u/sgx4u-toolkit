import { describe, expect, it } from "vitest";
import { splitCodePoints } from "./split-code-points.js";

describe("splitCodePoints", () => {
    it("splits on code points", () => {
        expect(splitCodePoints("")).toEqual([]);
        expect(splitCodePoints("😀")).toEqual(["😀"]);
        expect(splitCodePoints("e\u0301")).toEqual(["e", "\u0301"]);
        expect(splitCodePoints(null)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(splitCodePoints(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: "",
            expected: [],
            scenario: "an empty string",
        },
        {
            input: "👨‍👩‍👧",
            expected: ["👨", "\u200d", "👩", "\u200d", "👧"],
            scenario: "a family emoji grapheme",
        },
        {
            input: "e\u0301",
            expected: ["e", "\u0301"],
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
        expect(splitCodePoints(input)).toEqual(expected);
    });
});
