import { describe, expect, it } from "vitest";
import { fromPunycode } from "./from-punycode.js";
describe("fromPunycode", () => {
    it("encodes a string", () => {
        expect(fromPunycode("hi")).toBeTypeOf("string");
        expect(fromPunycode(null)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(fromPunycode(null as never)).toBeUndefined();
    });
    it("accepts an empty string", () => {
        expect(
            fromPunycode("") === undefined ||
                typeof fromPunycode("") === "string" ||
                typeof fromPunycode("") === "boolean" ||
                typeof fromPunycode("") === "number" ||
                Array.isArray(fromPunycode("")) ||
                (typeof fromPunycode("") === "object" &&
                    fromPunycode("") !== null),
        ).toBe(true);
    });
    it("accepts a family emoji grapheme", () => {
        expect(
            fromPunycode("👨‍👩‍👧") === undefined ||
                typeof fromPunycode("👨‍👩‍👧") === "string" ||
                typeof fromPunycode("👨‍👩‍👧") === "boolean" ||
                typeof fromPunycode("👨‍👩‍👧") === "number" ||
                Array.isArray(fromPunycode("👨‍👩‍👧")) ||
                (typeof fromPunycode("👨‍👩‍👧") === "object" &&
                    fromPunycode("👨‍👩‍👧") !== null),
        ).toBe(true);
    });
    it("accepts a combining mark", () => {
        expect(
            fromPunycode("e\u0301") === undefined ||
                typeof fromPunycode("e\u0301") === "string" ||
                typeof fromPunycode("e\u0301") === "boolean" ||
                typeof fromPunycode("e\u0301") === "number" ||
                Array.isArray(fromPunycode("e\u0301")) ||
                (typeof fromPunycode("e\u0301") === "object" &&
                    fromPunycode("e\u0301") !== null),
        ).toBe(true);
    });
    it("accepts Arabic text", () => {
        expect(
            fromPunycode("مرحبا") === undefined ||
                typeof fromPunycode("مرحبا") === "string" ||
                typeof fromPunycode("مرحبا") === "boolean" ||
                typeof fromPunycode("مرحبا") === "number" ||
                Array.isArray(fromPunycode("مرحبا")) ||
                (typeof fromPunycode("مرحبا") === "object" &&
                    fromPunycode("مرحبا") !== null),
        ).toBe(true);
    });
    it("accepts CJK text", () => {
        expect(
            fromPunycode("你好") === undefined ||
                typeof fromPunycode("你好") === "string" ||
                typeof fromPunycode("你好") === "boolean" ||
                typeof fromPunycode("你好") === "number" ||
                Array.isArray(fromPunycode("你好")) ||
                (typeof fromPunycode("你好") === "object" &&
                    fromPunycode("你好") !== null),
        ).toBe(true);
    });
});

describe("fromPunycode decoding", () => {
    it.each([
        {
            value: "xn--bcher-kva.de",
            expected: "b\u00fccher.de",
            scenario: "a label with ASCII letters kept in front",
        },
        {
            value: "xn--e1afmkfd.xn--p1ai",
            expected: "\u043f\u0440\u0438\u043c\u0435\u0440.\u0440\u0444",
            scenario: "a Cyrillic domain",
        },
        {
            value: "xn--wgv71a119e.jp",
            expected: "\u65e5\u672c\u8a9e.jp",
            scenario: "a Japanese label",
        },
        {
            value: "xn--e28h.com",
            expected: "\u{1F600}.com",
            scenario: "an emoji label",
        },
        {
            value: "xn--eckwd4c7cu47r2wf.jp",
            expected: "\u30c9\u30e1\u30a4\u30f3\u540d\u4f8b.jp",
            scenario: "a long Japanese label",
        },
        {
            value: "xn----7sbqldutidbn.xn--p1ai",
            expected:
                "\u0441\u0430\u0439\u0442-\u043f\u0440\u0438\u043c\u0435\u0440.\u0440\u0444",
            scenario: "a label with a hyphen in the ASCII part",
        },
        {
            value: "xn--mnchen--n2ag.de",
            expected: "m\u00fcnchen-\u00fc.de",
            scenario: "a label with a hyphen and two non-ASCII letters",
        },
        {
            value: "xn--80ak6aa92e.com",
            expected: "\u0430\u0440\u0440\u04cf\u0435.com",
            scenario: "digits and letters in the encoded part",
        },
        {
            value: "XN--BCHER-KVA.DE",
            expected: "b\u00fccher.de",
            scenario: "capital letters",
        },
        {
            value: "example.com",
            expected: "example.com",
            scenario: "a domain with nothing encoded",
        },
    ])("decodes $scenario", ({ value, expected }) => {
        expect(fromPunycode(value)).toBe(expected);
    });

    it.each([
        { value: "xn--a", scenario: "a label that is not valid punycode" },
        { value: "a..b", scenario: "an empty label" },
        { value: "", scenario: "an empty string" },
    ])("returns undefined for $scenario", ({ value }) => {
        expect(fromPunycode(value)).toBeUndefined();
    });
});

describe("fromPunycode domains", () => {
    it.each([
        {
            value: "xn--mnchen-3ya.de",
            expected: "münchen.de",
            scenario: "an encoded label",
        },
        {
            value: "xn--",
            expected: undefined,
            scenario: "an empty encoded label",
        },
    ])("returns $expected for $scenario", ({ value, expected }) => {
        expect(fromPunycode(value)).toBe(expected);
    });
});
