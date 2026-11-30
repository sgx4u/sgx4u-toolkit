import { describe, expect, it } from "vitest";
import { toTitleCase } from "./to-title-case.js";

describe("toTitleCase", () => {
    it("capitalizes words and keeps APA small words down", () => {
        expect(toTitleCase("the lord of the rings")).toBe(
            "The Lord Of The Rings",
        );
        expect(
            toTitleCase({ value: "the lord of the rings", style: "apa" }),
        ).toBe("The Lord of the Rings");
        expect(
            toTitleCase({ value: "a tale of two cities", style: "apa" }),
        ).toBe("A Tale of Two Cities");
        expect(
            toTitleCase({ value: "war and peace", style: "chicago" }),
        ).toContain("and");
        expect(toTitleCase("")).toBe("");
        expect(toTitleCase(null as unknown as string)).toBeUndefined();
        expect(() =>
            toTitleCase({ value: "a", style: "nope" as "apa" }),
        ).toThrow(RangeError);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(toTitleCase(null as never)).toBeUndefined();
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
        expect(toTitleCase(input)).toEqual(expected);
    });
    it("throws when locale is empty or not text", () => {
        expect(() => toTitleCase({ value: "a", locale: "" })).toThrow(
            RangeError,
        );
        expect(() => toTitleCase({ value: "a", locale: 1 as never })).toThrow(
            TypeError,
        );
    });
});

describe("toTitleCase smallWords validation", () => {
    it.each([
        { smallWords: "of", scenario: "a string" },
        { smallWords: ["of", 5], scenario: "a list with a non-string" },
    ])("throws a TypeError when smallWords is $scenario", ({ smallWords }) => {
        expect(() =>
            toTitleCase({ value: "war of peace", smallWords } as never),
        ).toThrow(TypeError);
    });
});

describe("toTitleCase Chicago style", () => {
    it("keeps small words lowercase inside the title", () => {
        expect(
            toTitleCase({ value: "the lord of the rings", style: "chicago" }),
        ).toBe("The Lord of the Rings");
    });
});
