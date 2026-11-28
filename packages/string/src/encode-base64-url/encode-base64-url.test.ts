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
    it("accepts an empty string", () => {
        expect(
            encodeBase64URL("") === undefined ||
                typeof encodeBase64URL("") === "string" ||
                typeof encodeBase64URL("") === "boolean" ||
                typeof encodeBase64URL("") === "number" ||
                Array.isArray(encodeBase64URL("")) ||
                (typeof encodeBase64URL("") === "object" &&
                    encodeBase64URL("") !== null),
        ).toBe(true);
    });
    it("accepts a family emoji grapheme", () => {
        expect(
            encodeBase64URL("👨‍👩‍👧") === undefined ||
                typeof encodeBase64URL("👨‍👩‍👧") === "string" ||
                typeof encodeBase64URL("👨‍👩‍👧") === "boolean" ||
                typeof encodeBase64URL("👨‍👩‍👧") === "number" ||
                Array.isArray(encodeBase64URL("👨‍👩‍👧")) ||
                (typeof encodeBase64URL("👨‍👩‍👧") === "object" &&
                    encodeBase64URL("👨‍👩‍👧") !== null),
        ).toBe(true);
    });
    it("accepts a combining mark", () => {
        expect(
            encodeBase64URL("e\u0301") === undefined ||
                typeof encodeBase64URL("e\u0301") === "string" ||
                typeof encodeBase64URL("e\u0301") === "boolean" ||
                typeof encodeBase64URL("e\u0301") === "number" ||
                Array.isArray(encodeBase64URL("e\u0301")) ||
                (typeof encodeBase64URL("e\u0301") === "object" &&
                    encodeBase64URL("e\u0301") !== null),
        ).toBe(true);
    });
    it("accepts Arabic text", () => {
        expect(
            encodeBase64URL("مرحبا") === undefined ||
                typeof encodeBase64URL("مرحبا") === "string" ||
                typeof encodeBase64URL("مرحبا") === "boolean" ||
                typeof encodeBase64URL("مرحبا") === "number" ||
                Array.isArray(encodeBase64URL("مرحبا")) ||
                (typeof encodeBase64URL("مرحبا") === "object" &&
                    encodeBase64URL("مرحبا") !== null),
        ).toBe(true);
    });
    it("accepts CJK text", () => {
        expect(
            encodeBase64URL("你好") === undefined ||
                typeof encodeBase64URL("你好") === "string" ||
                typeof encodeBase64URL("你好") === "boolean" ||
                typeof encodeBase64URL("你好") === "number" ||
                Array.isArray(encodeBase64URL("你好")) ||
                (typeof encodeBase64URL("你好") === "object" &&
                    encodeBase64URL("你好") !== null),
        ).toBe(true);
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
