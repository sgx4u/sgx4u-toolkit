import { describe, expect, it } from "vitest";
import { getSoundex } from "./get-soundex.js";
describe("getSoundex", () => {
    it("encodes the classic examples", () => {
        expect(getSoundex("Robert")).toBe("R163");
        expect(getSoundex("Rupert")).toBe("R163");
        expect(getSoundex("Ashcraft")).toBe("A261");
        expect(getSoundex("123")).toBeUndefined();
        expect(getSoundex(null)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(getSoundex(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: "",
            expected: undefined,
            scenario: "an empty string",
        },
        {
            input: "👨‍👩‍👧",
            expected: undefined,
            scenario: "a family emoji grapheme",
        },
        {
            input: "e\u0301",
            expected: "E000",
            scenario: "a combining mark",
        },
        {
            input: "مرحبا",
            expected: undefined,
            scenario: "Arabic text",
        },
        {
            input: "你好",
            expected: undefined,
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(getSoundex(input)).toEqual(expected);
    });
});

describe("getSoundex words", () => {
    it.each([
        { value: "Robert", expected: "R163", scenario: "a classic name" },
        {
            value: "Rupert",
            expected: "R163",
            scenario: "a name that sounds like Robert",
        },
        {
            value: "Ashcraft",
            expected: "A261",
            scenario: "a name where H separates equal codes",
        },
        {
            value: "Smith",
            expected: "S530",
            scenario: "a short name padded with a zero",
        },
        {
            value: "Schmidt",
            expected: "S530",
            scenario: "a name starting with a consonant cluster",
        },
        {
            value: "Knight",
            expected: "K523",
            scenario: "a silent initial consonant",
        },
        {
            value: "Aerial",
            expected: "A640",
            scenario: "a name starting with a vowel",
        },
        {
            value: "Why",
            expected: "W000",
            scenario: "a word with no coded letters after the first",
        },
        {
            value: "Tchaikovsky",
            expected: "T221",
            scenario: "a long name cut to four characters",
        },
        {
            value: "Accent",
            expected: "A253",
            scenario: "adjacent letters with the same code",
        },
        {
            value: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
            expected: "A123",
            scenario: "the whole alphabet",
        },
    ])("encodes $scenario", ({ value, expected }) => {
        expect(getSoundex(value)).toBe(expected);
    });

    it.each([
        { value: "", scenario: "an empty string" },
        { value: "123", scenario: "digits only" },
    ])("returns undefined for $scenario", ({ value }) => {
        expect(getSoundex(value)).toBeUndefined();
    });
});
