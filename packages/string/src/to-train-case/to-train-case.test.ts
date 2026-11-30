import { describe, expect, it } from "vitest";
import { toTrainCase } from "./to-train-case.js";

describe("toTrainCase", () => {
    it("converts separators and camel boundaries", () => {
        expect(toTrainCase("foo bar")).toBe("Foo-Bar");
        expect(toTrainCase("fooBar")).toBe("Foo-Bar");
        expect(toTrainCase("XMLHttpRequest")).toBe("Xml-Http-Request");
        expect(toTrainCase("")).toBe("");
        expect(toTrainCase(null as never)).toBeUndefined();
    });

    it("honors consecutive uppercase and merged digits", () => {
        expect(toTrainCase("userID")).toBe("User-Id");
        expect(
            toTrainCase({
                value: "userID",
                keepConsecutiveUppercase: true,
            }),
        ).toBe("User-ID");
        expect(
            toTrainCase({ value: "V1.2", mergeAmbiguousCharacters: true }),
        ).toBe("V12");
    });

    it("rejects a bad locale", () => {
        expect(() => toTrainCase({ value: "a", locale: "" })).toThrow(
            RangeError,
        );
        expect(() =>
            toTrainCase({ value: "a", locale: 1 as unknown as string }),
        ).toThrow(TypeError);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(toTrainCase(null as never)).toBeUndefined();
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
        expect(toTrainCase(input)).toEqual(expected);
    });
    it("throws when locale is empty or not text", () => {
        expect(() => toTrainCase({ value: "a", locale: "" })).toThrow(
            RangeError,
        );
        expect(() => toTrainCase({ value: "a", locale: 1 as never })).toThrow(
            TypeError,
        );
    });
});

describe("toTrainCase with a locale", () => {
    it("uses the locale when converting", () => {
        expect(toTrainCase({ value: "hello world", locale: "en" })).toBe(
            "Hello-World",
        );
    });
});

describe("toTrainCase words that mix letters and digits", () => {
    it("does not treat one capital letter and digits as an acronym", () => {
        expect(
            toTrainCase({
                value: "V1.2",
                mergeAmbiguousCharacters: true,
                keepConsecutiveUppercase: true,
            }),
        ).toBe("V12");
    });

    it("keeps one capital letter and digits as one word", () => {
        expect(
            toTrainCase({ value: "V1.2", mergeAmbiguousCharacters: true }),
        ).toBe("V12");
    });
});
