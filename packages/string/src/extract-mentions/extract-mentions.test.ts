import { describe, expect, it } from "vitest";
import { extractMentions } from "./extract-mentions.js";
describe("extractMentions", () => {
    it("finds mentions", () => {
        expect(extractMentions("hi @ada and @bob")).toEqual(["@ada", "@bob"]);
        expect(extractMentions("none")).toEqual([]);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(extractMentions(null as never)).toBeUndefined();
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
        expect(extractMentions(input)).toEqual(expected);
    });
});
