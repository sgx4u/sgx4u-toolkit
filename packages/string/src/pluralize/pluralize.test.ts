import { describe, expect, it } from "vitest";
import { isPlural } from "../is-plural/is-plural.js";
import { isSingular } from "../is-singular/is-singular.js";
import { singularize } from "../singularize/singularize.js";
import { pluralize } from "./pluralize.js";

const nounPairs = [
    ["cat", "cats"],
    ["city", "cities"],
    ["bus", "buses"],
    ["person", "people"],
    ["child", "children"],
    ["mouse", "mice"],
    ["goose", "geese"],
    ["foot", "feet"],
    ["tooth", "teeth"],
    ["man", "men"],
    ["woman", "women"],
    ["datum", "data"],
    ["index", "indexes"],
    ["octopus", "octopuses"],
] as const;

const uncountableNouns = [
    "sheep",
    "series",
    "species",
    "information",
    "rice",
    "money",
    "news",
] as const;

describe("pluralize", () => {
    it.each(nounPairs)(
        "inflects %s and %s and round-trips",
        (singular, plural) => {
            expect(pluralize(singular)).toBe(plural);
            expect(pluralize({ value: singular, count: 2 })).toBe(plural);
            expect(pluralize({ value: singular, count: 1 })).toBe(singular);
            expect(pluralize({ value: plural, count: 1 })).toBe(singular);
            expect(singularize(pluralize(singular))).toBe(singular);
            expect(pluralize(singularize(plural))).toBe(plural);
            expect(isPlural(plural)).toBe(true);
            expect(isSingular(plural)).toBe(false);
            expect(isPlural(singular)).toBe(false);
            expect(isSingular(singular)).toBe(true);
        },
    );

    it.each(uncountableNouns)(
        "keeps uncountable %s and treats it as both",
        (noun) => {
            expect(pluralize(noun)).toBe(noun);
            expect(pluralize({ value: noun, count: 1 })).toBe(noun);
            expect(singularize(pluralize(noun))).toBe(noun);
            expect(pluralize(singularize(noun))).toBe(noun);
            expect(isPlural(noun)).toBe(true);
            expect(isSingular(noun)).toBe(true);
        },
    );

    it("rejects a non-English locale and a bad count", () => {
        expect(() => pluralize({ value: "cat", locale: "fr" })).toThrow(
            RangeError,
        );
        expect(() => pluralize({ value: "cat", count: "2" as never })).toThrow(
            TypeError,
        );
        expect(() =>
            pluralize({ value: "cat", count: Number.POSITIVE_INFINITY }),
        ).toThrow(RangeError);
    });

    it("returns undefined for a non-string and keeps an empty string", () => {
        expect(pluralize("")).toBe("");
        expect(pluralize(1 as never)).toBeUndefined();
        expect(isPlural("")).toBe(false);
        expect(isSingular("")).toBe(false);
        expect(isPlural(1 as never)).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(pluralize(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: "",
            expected: "",
            scenario: "an empty string",
        },
        {
            input: "👨‍👩‍👧",
            expected: "👨\u200d👩\u200d👧s",
            scenario: "a family emoji grapheme",
        },
        {
            input: "e\u0301",
            expected: "e\u0301s",
            scenario: "a combining mark",
        },
        {
            input: "مرحبا",
            expected: "مرحباs",
            scenario: "Arabic text",
        },
        {
            input: "你好",
            expected: "你好s",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(pluralize(input)).toEqual(expected);
    });
    it("throws when locale is empty or not text", () => {
        expect(() => pluralize({ value: "a", locale: "" })).toThrow(RangeError);
        expect(() => pluralize({ value: "a", locale: 1 as never })).toThrow(
            TypeError,
        );
    });
});

describe("pluralize casing and locale", () => {
    it.each([
        { value: "CAT", expected: "CATS", scenario: "all capitals" },
        { value: "Cat", expected: "Cats", scenario: "a leading capital" },
        { value: "", expected: "", scenario: "an empty string" },
    ])("keeps the casing of $scenario", ({ value, expected }) => {
        expect(pluralize(value)).toBe(expected);
    });

    it.each([
        { locale: "fr", scenario: "a French locale string" },
        { locale: ["fr", "en"], scenario: "a list that starts with French" },
    ])("throws a RangeError for $scenario", ({ locale }) => {
        expect(() => pluralize({ value: "cat", locale })).toThrow(RangeError);
    });

    it("accepts an English regional locale in a list", () => {
        expect(pluralize({ value: "cat", locale: ["en-GB"] })).toBe("cats");
    });
});

describe("pluralize endings and plural input", () => {
    it.each([
        { value: "box", expected: "boxes", scenario: "a noun ending in x" },
        {
            value: "church",
            expected: "churches",
            scenario: "a noun ending in ch",
        },
        { value: "day", expected: "days", scenario: "a vowel followed by y" },
        {
            value: "children",
            expected: "children",
            scenario: "an irregular plural already",
        },
        {
            value: "people",
            expected: "people",
            scenario: "an irregular plural of person",
        },
        {
            value: "men",
            expected: "men",
            scenario: "an irregular plural of man",
        },
        {
            value: "women",
            expected: "women",
            scenario: "an irregular plural of woman",
        },
        {
            value: "indexes",
            expected: "indexes",
            scenario: "a regular plural already",
        },
        {
            value: "octopuses",
            expected: "octopuses",
            scenario: "an -us plural already",
        },
        {
            value: "buses",
            expected: "buses",
            scenario: "an -es plural already",
        },
        {
            value: "cities",
            expected: "cities",
            scenario: "an -ies plural already",
        },
        {
            value: "mice",
            expected: "mice",
            scenario: "an irregular plural of mouse",
        },
        { value: "sheep", expected: "sheep", scenario: "an uncountable noun" },
    ])("pluralizes $scenario", ({ value, expected }) => {
        expect(pluralize(value)).toBe(expected);
    });
});

describe("pluralize irregular nouns", () => {
    it.each([
        { scenario: "a noun ending in fe", value: "knife", expected: "knives" },
        { scenario: "a noun ending in f", value: "wolf", expected: "wolves" },
        { scenario: "a noun in is", value: "analysis", expected: "analyses" },
        {
            scenario: "a noun in ion from Greek",
            value: "criterion",
            expected: "criteria",
        },
        {
            scenario: "a noun ending in o that takes es",
            value: "potato",
            expected: "potatoes",
        },
        {
            scenario: "a noun with a doubled z",
            value: "quiz",
            expected: "quizzes",
        },
    ])("pluralizes $scenario", ({ value, expected }) => {
        expect(pluralize({ value, count: 2 })).toBe(expected);
    });
});
