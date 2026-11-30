import { describe, expect, it } from "vitest";
import { toPathCase } from "./to-path-case.js";

describe("toPathCase", () => {
    it("converts separators and camel boundaries", () => {
        expect(toPathCase("foo bar")).toBe("foo/bar");
        expect(toPathCase("fooBar")).toBe("foo/bar");
        expect(toPathCase("XMLHttpRequest")).toBe("xml/http/request");
        expect(toPathCase("")).toBe("");
        expect(toPathCase(null as never)).toBeUndefined();
    });

    it("honors consecutive uppercase and merged digits", () => {
        expect(toPathCase("userID")).toBe("user/id");
        expect(
            toPathCase({
                value: "userID",
                keepConsecutiveUppercase: true,
            }),
        ).toBe("user/id");
        expect(
            toPathCase({ value: "V1.2", mergeAmbiguousCharacters: true }),
        ).toBe("v12");
    });

    it("rejects a bad locale", () => {
        expect(() => toPathCase({ value: "a", locale: "" })).toThrow(
            RangeError,
        );
        expect(() =>
            toPathCase({ value: "a", locale: 1 as unknown as string }),
        ).toThrow(TypeError);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(toPathCase(null as never)).toBeUndefined();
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
        expect(toPathCase(input)).toEqual(expected);
    });
    it("throws when locale is empty or not text", () => {
        expect(() => toPathCase({ value: "a", locale: "" })).toThrow(
            RangeError,
        );
        expect(() => toPathCase({ value: "a", locale: 1 as never })).toThrow(
            TypeError,
        );
    });
});
