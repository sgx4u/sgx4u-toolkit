import { describe, expect, it } from "vitest";
import { splitLines } from "./split-lines.js";
describe("splitLines", () => {
    it("splits on all three newlines", () => {
        expect(splitLines("a\nb\r\nc\rd")).toEqual(["a", "b", "c", "d"]);
        expect(splitLines({ value: "a\n\nb", omitEmpty: true })).toEqual([
            "a",
            "b",
        ]);
        expect(splitLines("")).toEqual([""]);
        expect(splitLines(null as unknown as string)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(splitLines(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: "",
            expected: [""],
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
        expect(splitLines(input)).toEqual(expected);
    });
});
