import { describe, expect, it } from "vitest";
import { getIndefiniteArticle } from "./get-indefinite-article.js";
describe("getIndefiniteArticle", () => {
    it("chooses a or an from pronunciation", () => {
        expect(getIndefiniteArticle("apple")).toBe("an");
        expect(getIndefiniteArticle("honour")).toBe("an");
        expect(getIndefiniteArticle("unicorn")).toBe("a");
        expect(getIndefiniteArticle("8")).toBe("an");
        expect(getIndefiniteArticle("FBI")).toBe("an");
        expect(getIndefiniteArticle("cat")).toBe("a");
        expect(getIndefiniteArticle(null as unknown as string)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(getIndefiniteArticle(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: "",
            expected: "a",
            scenario: "an empty string",
        },
        {
            input: "👨‍👩‍👧",
            expected: "a",
            scenario: "a family emoji grapheme",
        },
        {
            input: "e\u0301",
            expected: "an",
            scenario: "a combining mark",
        },
        {
            input: "مرحبا",
            expected: "a",
            scenario: "Arabic text",
        },
        {
            input: "你好",
            expected: "a",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(getIndefiniteArticle(input)).toEqual(expected);
    });
    it("throws when locale is empty or not text", () => {
        expect(() => getIndefiniteArticle({ value: "a", locale: "" })).toThrow(
            RangeError,
        );
        expect(() =>
            getIndefiniteArticle({ value: "a", locale: 1 as never }),
        ).toThrow(TypeError);
    });
});

describe("getIndefiniteArticle numbers and initialisms", () => {
    it.each([
        {
            value: "5",
            expected: "a",
            scenario: "a digit read as a consonant sound",
        },
        {
            value: "8000",
            expected: "an",
            scenario: "a number starting with eight",
        },
        { value: "11", expected: "an", scenario: "eleven" },
        { value: "18", expected: "an", scenario: "eighteen" },
        {
            value: "123",
            expected: "a",
            scenario: "a number that starts with a one",
        },
        {
            value: "FBI",
            expected: "an",
            scenario:
                "an initialism whose first letter name starts with a vowel sound",
        },
        {
            value: "CIA",
            expected: "a",
            scenario:
                "an initialism whose first letter name starts with a consonant sound",
        },
        {
            value: "X-ray",
            expected: "a",
            scenario: "a hyphenated word with a single capital",
        },
        {
            value: "umbrella",
            expected: "an",
            scenario: "a word that starts with a vowel",
        },
        {
            value: "cat",
            expected: "a",
            scenario: "a word that starts with a consonant",
        },
    ])("returns $expected for $scenario", ({ value, expected }) => {
        expect(getIndefiniteArticle(value)).toBe(expected);
    });
});

describe("getIndefiniteArticle locale", () => {
    it("throws a RangeError for a non-English locale", () => {
        expect(() =>
            getIndefiniteArticle({ value: "apple", locale: "fr" }),
        ).toThrow(RangeError);
    });

    it("uses English when the locale is omitted", () => {
        expect(getIndefiniteArticle({ value: "apple" })).toBe("an");
    });
});
