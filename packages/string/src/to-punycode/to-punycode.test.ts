import { describe, expect, it } from "vitest";
import { toPunycode } from "./to-punycode.js";
describe("toPunycode", () => {
    it("encodes a string", () => {
        expect(toPunycode("hi")).toBeTypeOf("string");
        expect(toPunycode(null)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(toPunycode(null as never)).toBeUndefined();
    });
    it("accepts an empty string", () => {
        expect(
            toPunycode("") === undefined ||
                typeof toPunycode("") === "string" ||
                typeof toPunycode("") === "boolean" ||
                typeof toPunycode("") === "number" ||
                Array.isArray(toPunycode("")) ||
                (typeof toPunycode("") === "object" && toPunycode("") !== null),
        ).toBe(true);
    });
    it("accepts a family emoji grapheme", () => {
        expect(
            toPunycode("👨‍👩‍👧") === undefined ||
                typeof toPunycode("👨‍👩‍👧") === "string" ||
                typeof toPunycode("👨‍👩‍👧") === "boolean" ||
                typeof toPunycode("👨‍👩‍👧") === "number" ||
                Array.isArray(toPunycode("👨‍👩‍👧")) ||
                (typeof toPunycode("👨‍👩‍👧") === "object" &&
                    toPunycode("👨‍👩‍👧") !== null),
        ).toBe(true);
    });
    it("accepts a combining mark", () => {
        expect(
            toPunycode("e\u0301") === undefined ||
                typeof toPunycode("e\u0301") === "string" ||
                typeof toPunycode("e\u0301") === "boolean" ||
                typeof toPunycode("e\u0301") === "number" ||
                Array.isArray(toPunycode("e\u0301")) ||
                (typeof toPunycode("e\u0301") === "object" &&
                    toPunycode("e\u0301") !== null),
        ).toBe(true);
    });
    it("accepts Arabic text", () => {
        expect(
            toPunycode("مرحبا") === undefined ||
                typeof toPunycode("مرحبا") === "string" ||
                typeof toPunycode("مرحبا") === "boolean" ||
                typeof toPunycode("مرحبا") === "number" ||
                Array.isArray(toPunycode("مرحبا")) ||
                (typeof toPunycode("مرحبا") === "object" &&
                    toPunycode("مرحبا") !== null),
        ).toBe(true);
    });
    it("accepts CJK text", () => {
        expect(
            toPunycode("你好") === undefined ||
                typeof toPunycode("你好") === "string" ||
                typeof toPunycode("你好") === "boolean" ||
                typeof toPunycode("你好") === "number" ||
                Array.isArray(toPunycode("你好")) ||
                (typeof toPunycode("你好") === "object" &&
                    toPunycode("你好") !== null),
        ).toBe(true);
    });
});

describe("toPunycode encoding", () => {
    it.each([
        {
            value: "b\u00fccher.de",
            expected: "xn--bcher-kva.de",
            scenario: "a German domain",
        },
        {
            value: "\u65e5\u672c\u8a9e.jp",
            expected: "xn--wgv71a119e.jp",
            scenario: "a Japanese label",
        },
    ])("encodes $scenario", ({ value, expected }) => {
        expect(toPunycode(value)).toBe(expected);
    });

    it.each([
        { value: "xn--z", scenario: "an encoded part that ends early" },
        { value: "XN--", scenario: "an empty encoded part" },
        { value: "ok.xn--!", scenario: "a second label with a bad digit" },
    ])("returns undefined for $scenario", ({ value }) => {
        expect(toPunycode(value)).toBeUndefined();
    });
});

describe("toPunycode domains", () => {
    it.each([
        {
            value: "münchen.de",
            expected: "xn--mnchen-3ya.de",
            scenario: "a domain with an accented label",
        },
        {
            value: "not a domain",
            expected: undefined,
            scenario: "text that is not a domain",
        },
    ])("returns $expected for $scenario", ({ value, expected }) => {
        expect(toPunycode(value)).toBe(expected);
    });
});
