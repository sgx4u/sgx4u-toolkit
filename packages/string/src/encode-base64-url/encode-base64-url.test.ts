import { describe, expect, it } from "vitest";
import { encodeBase64URL } from "./encode-base64-url.js";
import { decodeBase64URL } from "../decode-base64-url/decode-base64-url.js";
describe("encodeBase64URL", () => {
    it("encodes a string", () => {
        expect(encodeBase64URL("hi")).toBeTypeOf("string");
        expect(encodeBase64URL(null)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(encodeBase64URL(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: "",
            expected: "",
            scenario: "an empty string",
        },
        {
            input: "👨‍👩‍👧",
            expected: "8J-RqOKAjfCfkanigI3wn5Gn",
            scenario: "a family emoji grapheme",
        },
        {
            input: "e\u0301",
            expected: "ZcyB",
            scenario: "a combining mark",
        },
        {
            input: "مرحبا",
            expected: "2YXYsdit2KjYpw",
            scenario: "Arabic text",
        },
        {
            input: "你好",
            expected: "5L2g5aW9",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(encodeBase64URL(input)).toEqual(expected);
    });
});

describe("encodeBase64URL block sizes", () => {
    it.each([
        { value: "a", expected: "YQ", scenario: "one byte" },
        { value: "ab", expected: "YWI", scenario: "two bytes" },
        { value: "abc", expected: "YWJj", scenario: "three bytes" },
    ])("encodes $scenario without padding", ({ value, expected }) => {
        expect(encodeBase64URL(value)).toBe(expected);
    });
});

describe("encodeBase64URL round trip and alphabet", () => {
    it.each([
        { value: "", scenario: "an empty string" },
        { value: "a", scenario: "one character" },
        { value: "hello", scenario: "a word" },
        { value: "😀", scenario: "an emoji" },
        { value: "münchen", scenario: "accented text" },
    ])("decodes back to the original for $scenario", ({ value }) => {
        expect(decodeBase64URL(encodeBase64URL(value))).toBe(value);
    });

    it("encodes control characters without padding", () => {
        expect(encodeBase64URL("\u0000\u0001\u0002\u0003")).toBe("AAECAw");
    });
});
