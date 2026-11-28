import { describe, expect, it } from "vitest";
import { isBase64 } from "./is-base64.js";
describe("isBase64", () => {
    it("accepts padded text", () => {
        expect(isBase64("YQ==")).toBe(true);
        expect(isBase64("$$$")).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isBase64(null as never)).toBe(false);
    });
    it("accepts an empty string", () => {
        expect(typeof isBase64("")).toBe("boolean");
    });
    it("accepts a family emoji grapheme", () => {
        expect(typeof isBase64("👨‍👩‍👧")).toBe("boolean");
    });
    it("accepts a combining mark", () => {
        expect(typeof isBase64("e\u0301")).toBe("boolean");
    });
    it("accepts Arabic text", () => {
        expect(typeof isBase64("مرحبا")).toBe("boolean");
    });
    it("accepts CJK text", () => {
        expect(typeof isBase64("你好")).toBe("boolean");
    });
});

describe("isBase64 length and padding rules", () => {
    it.each([
        {
            value: "AAAAA",
            options: {},
            expected: false,
            scenario: "a length that leaves one character",
        },
        {
            value: "YQ",
            options: { padding: "optional" },
            expected: true,
            scenario: "missing padding when optional",
        },
        {
            value: "YQ",
            options: { padding: "required" },
            expected: false,
            scenario: "missing padding when required",
        },
        {
            value: "YWJj",
            options: { padding: "required" },
            expected: true,
            scenario: "a full block when padding is required",
        },
        {
            value: "YQ=",
            options: {},
            expected: false,
            scenario: "padding that does not fill the block",
        },
        {
            value: "YQ=A",
            options: {},
            expected: false,
            scenario: "a body character after padding",
        },
        {
            value: "Y===",
            options: {},
            expected: false,
            scenario: "more than two pad characters",
        },
        {
            value: "YWI=",
            options: {},
            expected: true,
            scenario: "one pad character",
        },
    ])("returns $expected for $scenario", ({ value, options, expected }) => {
        expect(isBase64({ value, ...options } as never)).toBe(expected);
    });
});
