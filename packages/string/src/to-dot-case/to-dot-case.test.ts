import { describe, expect, it } from "vitest";
import { toDotCase } from "./to-dot-case.js";

describe("toDotCase", () => {
    it("converts separators and camel boundaries", () => {
        expect(toDotCase("foo bar")).toBe("foo.bar");
        expect(toDotCase("fooBar")).toBe("foo.bar");
        expect(toDotCase("XMLHttpRequest")).toBe("xml.http.request");
        expect(toDotCase("")).toBe("");
        expect(toDotCase(null as never)).toBeUndefined();
    });

    it("honors consecutive uppercase and merged digits", () => {
        expect(toDotCase("userID")).toBe("user.id");
        expect(
            toDotCase({
                value: "userID",
                keepConsecutiveUppercase: true,
            }),
        ).toBe("user.id");
        expect(
            toDotCase({ value: "V1.2", mergeAmbiguousCharacters: true }),
        ).toBe("v12");
    });

    it("rejects a bad locale", () => {
        expect(() => toDotCase({ value: "a", locale: "" })).toThrow(RangeError);
        expect(() =>
            toDotCase({ value: "a", locale: 1 as unknown as string }),
        ).toThrow(TypeError);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(toDotCase(null as never)).toBeUndefined();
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
        expect(toDotCase(input)).toEqual(expected);
    });
    it("throws when locale is empty or not text", () => {
        expect(() => toDotCase({ value: "a", locale: "" })).toThrow(RangeError);
        expect(() => toDotCase({ value: "a", locale: 1 as never })).toThrow(
            TypeError,
        );
    });
});
