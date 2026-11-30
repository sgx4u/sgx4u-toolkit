import { describe, expect, it } from "vitest";
import { isBase64URL } from "./is-base64-url.js";
describe("isBase64URL", () => {
    it("rejects standard padding", () => {
        expect(isBase64URL("YQ")).toBe(true);
        expect(isBase64URL("YQ==")).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isBase64URL(null as never)).toBe(false);
    });
    it.each([
        {
            input: "",
            expected: true,
            scenario: "an empty string",
        },
        {
            input: "👨‍👩‍👧",
            expected: false,
            scenario: "a family emoji grapheme",
        },
        {
            input: "e\u0301",
            expected: false,
            scenario: "a combining mark",
        },
        {
            input: "مرحبا",
            expected: false,
            scenario: "Arabic text",
        },
        {
            input: "你好",
            expected: false,
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(isBase64URL(input)).toEqual(expected);
    });
});
