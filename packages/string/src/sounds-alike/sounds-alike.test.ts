import { describe, expect, it } from "vitest";
import { soundsAlike } from "./sounds-alike.js";
describe("soundsAlike", () => {
    it("matches Smith and Schmidt", () => {
        expect(soundsAlike({ first: "Smith", second: "Schmidt" })).toBe(true);
        expect(
            soundsAlike({
                first: "Robert",
                second: "Rupert",
                algorithm: "soundex",
            }),
        ).toBe(true);
        expect(
            soundsAlike({ first: 1 as unknown as string, second: "a" }),
        ).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(soundsAlike(null as never)).toBe(false);
    });
    it.each([
        {
            input: { first: "", second: "Schmidt" },
            expected: false,
            scenario: "an empty string",
        },
        {
            input: { first: "👨‍👩‍👧", second: "Schmidt" },
            expected: false,
            scenario: "a family emoji grapheme",
        },
        {
            input: { first: "e\u0301", second: "Schmidt" },
            expected: false,
            scenario: "a combining mark",
        },
        {
            input: { first: "مرحبا", second: "Schmidt" },
            expected: false,
            scenario: "Arabic text",
        },
        {
            input: { first: "你好", second: "Schmidt" },
            expected: false,
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(soundsAlike(input)).toEqual(expected);
    });
});

describe("soundsAlike metaphone", () => {
    it.each([
        {
            first: "Knight",
            second: "Night",
            expected: true,
            scenario: "words with the same metaphone code",
        },
        {
            first: "Smith",
            second: "Jones",
            expected: false,
            scenario: "words with different metaphone codes",
        },
        {
            first: "123",
            second: "456",
            expected: false,
            scenario: "text with nothing to encode",
        },
    ])("returns $expected for $scenario", ({ first, second, expected }) => {
        expect(soundsAlike({ first, second, algorithm: "metaphone" })).toBe(
            expected,
        );
    });
});
