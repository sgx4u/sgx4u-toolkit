import { describe, expect, it } from "vitest";
import { isTrainCase } from "./is-train-case.js";

describe("isTrainCase", () => {
    it("accepts the train-case conversion", () => {
        expect(isTrainCase("Xml-Http-Request")).toBe(true);
        expect(isTrainCase("Foo")).toBe(true);
        expect(isTrainCase("foo-bar")).toBe(false);
        expect(isTrainCase("")).toBe(false);
        expect(isTrainCase(null)).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isTrainCase(null as never)).toBe(false);
    });
    it.each([
        {
            input: "",
            expected: false,
            scenario: "an empty string",
        },
        {
            input: "👨‍👩‍👧",
            expected: true,
            scenario: "a family emoji grapheme",
        },
        {
            input: "e\u0301",
            expected: false,
            scenario: "a combining mark",
        },
        {
            input: "مرحبا",
            expected: true,
            scenario: "Arabic text",
        },
        {
            input: "你好",
            expected: true,
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(isTrainCase(input)).toEqual(expected);
    });
});
