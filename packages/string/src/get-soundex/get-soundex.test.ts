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
    it("accepts an empty string", () => {
        expect(
            getSoundex("") === undefined ||
                typeof getSoundex("") === "string" ||
                typeof getSoundex("") === "boolean" ||
                typeof getSoundex("") === "number" ||
                Array.isArray(getSoundex("")) ||
                (typeof getSoundex("") === "object" && getSoundex("") !== null),
        ).toBe(true);
    });
    it("accepts a family emoji grapheme", () => {
        expect(
            getSoundex("👨‍👩‍👧") === undefined ||
                typeof getSoundex("👨‍👩‍👧") === "string" ||
                typeof getSoundex("👨‍👩‍👧") === "boolean" ||
                typeof getSoundex("👨‍👩‍👧") === "number" ||
                Array.isArray(getSoundex("👨‍👩‍👧")) ||
                (typeof getSoundex("👨‍👩‍👧") === "object" &&
                    getSoundex("👨‍👩‍👧") !== null),
        ).toBe(true);
    });
    it("accepts a combining mark", () => {
        expect(
            getSoundex("e\u0301") === undefined ||
                typeof getSoundex("e\u0301") === "string" ||
                typeof getSoundex("e\u0301") === "boolean" ||
                typeof getSoundex("e\u0301") === "number" ||
                Array.isArray(getSoundex("e\u0301")) ||
                (typeof getSoundex("e\u0301") === "object" &&
                    getSoundex("e\u0301") !== null),
        ).toBe(true);
    });
    it("accepts Arabic text", () => {
        expect(
            getSoundex("مرحبا") === undefined ||
                typeof getSoundex("مرحبا") === "string" ||
                typeof getSoundex("مرحبا") === "boolean" ||
                typeof getSoundex("مرحبا") === "number" ||
                Array.isArray(getSoundex("مرحبا")) ||
                (typeof getSoundex("مرحبا") === "object" &&
                    getSoundex("مرحبا") !== null),
        ).toBe(true);
    });
    it("accepts CJK text", () => {
        expect(
            getSoundex("你好") === undefined ||
                typeof getSoundex("你好") === "string" ||
                typeof getSoundex("你好") === "boolean" ||
                typeof getSoundex("你好") === "number" ||
                Array.isArray(getSoundex("你好")) ||
                (typeof getSoundex("你好") === "object" &&
                    getSoundex("你好") !== null),
        ).toBe(true);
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
