import { describe, expect, it } from "vitest";
import { getInitials } from "./get-initials.js";
describe("getInitials", () => {
    it("takes the first grapheme of each word", () => {
        expect(getInitials("Mary Jane Watson")).toBe("MJ");
        expect(
            getInitials({ value: "Mary Jane Watson", maximumLength: 3 }),
        ).toBe("MJW");
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(getInitials(null as never)).toBeUndefined();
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
            expected: "م",
            scenario: "Arabic text",
        },
        {
            input: "你好",
            expected: "你",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(getInitials(input)).toEqual(expected);
    });
    it("throws when locale is empty or not text", () => {
        expect(() => getInitials({ value: "a", locale: "" })).toThrow(
            RangeError,
        );
        expect(() => getInitials({ value: "a", locale: 1 as never })).toThrow(
            TypeError,
        );
    });
});

describe("getInitials with a locale", () => {
    it("uses the locale to split words and uppercase", () => {
        expect(getInitials({ value: "mary jane", locale: "en" })).toBe("MJ");
    });

    it("uppercases Turkish i as dotted capital I", () => {
        expect(getInitials({ value: "istanbul", locale: "tr" })).toBe("İ");
        expect(getInitials({ value: "istanbul", locale: "en" })).toBe("I");
    });
});
