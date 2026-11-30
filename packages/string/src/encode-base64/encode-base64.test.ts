import { assert, property, string as arbitraryString } from "fast-check";
import { describe, expect, it } from "vitest";
import { decodeBase64 } from "../decode-base64/decode-base64.js";
import { encodeBase64 } from "./encode-base64.js";

describe("encodeBase64", () => {
    it("encodes a string", () => {
        expect(encodeBase64("hi")).toBe("aGk=");
        expect(encodeBase64(null)).toBeUndefined();
        expect(decodeBase64("aGk=")).toBe("hi");
        expect(decodeBase64("aGk")).toBe("hi");
        expect(decodeBase64("@@@")).toBeUndefined();
    });

    it("round-trips strings of length 30 or less", () => {
        assert(
            property(arbitraryString({ maxLength: 30 }), (value) => {
                expect(decodeBase64(encodeBase64(value))).toBe(value);
            }),
            { numRuns: 20, seed: 20_261_130 },
        );
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(encodeBase64(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: "",
            expected: "",
            scenario: "an empty string",
        },
        {
            input: "👨‍👩‍👧",
            expected: "8J+RqOKAjfCfkanigI3wn5Gn",
            scenario: "a family emoji grapheme",
        },
        {
            input: "e\u0301",
            expected: "ZcyB",
            scenario: "a combining mark",
        },
        {
            input: "مرحبا",
            expected: "2YXYsdit2KjYpw==",
            scenario: "Arabic text",
        },
        {
            input: "你好",
            expected: "5L2g5aW9",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(encodeBase64(input)).toEqual(expected);
    });
});

describe("encodeBase64 block sizes", () => {
    it.each([
        { value: "a", expected: "YQ==", scenario: "one byte" },
        { value: "ab", expected: "YWI=", scenario: "two bytes" },
        { value: "abc", expected: "YWJj", scenario: "three bytes" },
        { value: "abcd", expected: "YWJjZA==", scenario: "four bytes" },
    ])("encodes $scenario", ({ value, expected }) => {
        expect(encodeBase64(value)).toBe(expected);
    });
});

describe("encodeBase64 round trip", () => {
    it.each([
        { value: "", scenario: "an empty string" },
        { value: "a", scenario: "one character" },
        { value: "hello", scenario: "a word" },
        { value: "😀", scenario: "an emoji" },
        { value: "münchen", scenario: "accented text" },
    ])("decodes back to the original for $scenario", ({ value }) => {
        expect(decodeBase64(encodeBase64(value))).toBe(value);
    });
});
