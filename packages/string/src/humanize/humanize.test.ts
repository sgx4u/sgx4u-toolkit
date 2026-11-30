import { describe, expect, it } from "vitest";
import { humanize } from "./humanize.js";
describe("humanize", () => {
    it("turns a code name into a phrase", () => {
        expect(humanize("foo_bar")).toBe("Foo bar");
        expect(humanize(null)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(humanize(null as never)).toBeUndefined();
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
            expected: "E\u0301",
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
        expect(humanize(input)).toEqual(expected);
    });
});
