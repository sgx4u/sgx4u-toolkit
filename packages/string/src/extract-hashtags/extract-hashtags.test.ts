import { describe, expect, it } from "vitest";
import { extractHashtags } from "./extract-hashtags.js";
describe("extractHashtags", () => {
    it("finds hashtags", () => {
        expect(extractHashtags("#Hello #2")).toEqual(["#Hello", "#2"]);
        expect(extractHashtags("none")).toEqual([]);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(extractHashtags(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: "",
            expected: [],
            scenario: "an empty string",
        },
        {
            input: "👨‍👩‍👧",
            expected: [],
            scenario: "a family emoji grapheme",
        },
        {
            input: "e\u0301",
            expected: [],
            scenario: "a combining mark",
        },
        {
            input: "مرحبا",
            expected: [],
            scenario: "Arabic text",
        },
        {
            input: "你好",
            expected: [],
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(extractHashtags(input)).toEqual(expected);
    });
});
