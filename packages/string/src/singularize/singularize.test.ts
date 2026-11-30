import { describe, expect, it } from "vitest";
import { singularize } from "./singularize.js";
describe("singularize", () => {
    it("singularizes irregulars and regulars", () => {
        expect(singularize("cities")).toBe("city");
        expect(singularize("buses")).toBe("bus");
        expect(singularize("people")).toBe("person");
        expect(singularize("children")).toBe("child");
        expect(singularize("mice")).toBe("mouse");
        expect(singularize("geese")).toBe("goose");
        expect(singularize("women")).toBe("woman");
        expect(singularize("data")).toBe("datum");
        expect(singularize("indexes")).toBe("index");
        expect(singularize("octopuses")).toBe("octopus");
        expect(singularize("sheep")).toBe("sheep");
        expect(singularize("bus")).toBe("bus");
        expect(() => singularize({ value: "cats", locale: "fr" })).toThrow(
            RangeError,
        );
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(singularize(null as never)).toBeUndefined();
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
            expected: "e\u0301",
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
        expect(singularize(input)).toEqual(expected);
    });
    it("throws when locale is empty or not text", () => {
        expect(() => singularize({ value: "a", locale: "" })).toThrow(
            RangeError,
        );
        expect(() => singularize({ value: "a", locale: 1 as never })).toThrow(
            TypeError,
        );
    });
});

describe("singularize words whose stem has its own plural", () => {
    it("leaves a word whose stem pluralizes differently", () => {
        expect(singularize("mans")).toBe("mans");
    });

    it("keeps the casing of an all capital plural", () => {
        expect(singularize("CATS")).toBe("CAT");
    });
});

describe("singularize endings and singular input", () => {
    it.each([
        { value: "boxes", expected: "box", scenario: "a plural ending in xes" },
        {
            value: "churches",
            expected: "church",
            scenario: "a plural ending in ches",
        },
        { value: "days", expected: "day", scenario: "a vowel followed by ys" },
        {
            value: "buses",
            expected: "bus",
            scenario: "a plural ending in uses",
        },
        { value: "bus", expected: "bus", scenario: "a singular ending in s" },
        {
            value: "cities",
            expected: "city",
            scenario: "a plural ending in ies",
        },
        {
            value: "children",
            expected: "child",
            scenario: "an irregular plural",
        },
        {
            value: "people",
            expected: "person",
            scenario: "the irregular plural of person",
        },
        {
            value: "men",
            expected: "man",
            scenario: "the irregular plural of man",
        },
        {
            value: "women",
            expected: "woman",
            scenario: "the irregular plural of woman",
        },
        { value: "indexes", expected: "index", scenario: "a plural of index" },
        {
            value: "octopuses",
            expected: "octopus",
            scenario: "a plural of octopus",
        },
        {
            value: "mice",
            expected: "mouse",
            scenario: "the irregular plural of mouse",
        },
        { value: "data", expected: "datum", scenario: "the Latin plural data" },
        { value: "datum", expected: "datum", scenario: "a Latin singular" },
        { value: "sheep", expected: "sheep", scenario: "an uncountable noun" },
        {
            value: "wishes",
            expected: "wish",
            scenario: "a plural ending in shes",
        },
        {
            value: "lies",
            expected: "lie",
            scenario: "a plural of a vowel followed by ie",
        },
    ])("singularizes $scenario", ({ value, expected }) => {
        expect(singularize(value)).toBe(expected);
    });
});

describe("singularize irregular nouns", () => {
    it.each([
        {
            scenario: "a noun ending in ves from fe",
            value: "knives",
            expected: "knife",
        },
        {
            scenario: "a noun ending in ves from f",
            value: "wolves",
            expected: "wolf",
        },
        {
            scenario: "a noun ending in ses from is",
            value: "analyses",
            expected: "analysis",
        },
        {
            scenario: "a Greek plural in a",
            value: "criteria",
            expected: "criterion",
        },
        {
            scenario: "a noun with a doubled z",
            value: "quizzes",
            expected: "quiz",
        },
        { scenario: "wives", value: "wives", expected: "wife" },
    ])("singularizes $scenario", ({ value, expected }) => {
        expect(singularize(value)).toBe(expected);
    });
});
