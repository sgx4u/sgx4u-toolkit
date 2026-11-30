import { afterEach, describe, expect, it, vi } from "vitest";
import { fromPunycode } from "./from-punycode.js";
describe("fromPunycode", () => {
    it("encodes a string", () => {
        expect(fromPunycode("hi")).toBe("hi");
        expect(fromPunycode("xn--mnchen-3ya")).toBe("münchen");
        expect(fromPunycode(null)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(fromPunycode(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: "",
            expected: undefined,
            scenario: "an empty string",
        },
        {
            input: "👨‍👩‍👧",
            expected: undefined,
            scenario: "a family emoji grapheme",
        },
        {
            input: "e\u0301",
            expected: "é",
            scenario: "a decomposed acute accent",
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
        expect(fromPunycode(input)).toEqual(expected);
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
        { value: "xn--", scenario: "an empty encoded part" },
        { value: "xn--z", scenario: "an encoded part that ends early" },
        {
            value: "xn--!",
            scenario: "an encoded part with a character that is not a digit",
        },
        {
            value: "xn--é",
            scenario: "an encoded part with a non-ASCII digit",
        },
        {
            value: "xn--é-abc",
            scenario: "a non-ASCII character before the delimiter",
        },
        {
            value: "xn--99999a",
            scenario: "a code point above the Unicode range",
        },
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

describe("fromPunycode labels", () => {
    it.each([
        {
            value: "3",
            expected: "3",
            scenario: "a numeric label",
        },
        {
            value: "1.2",
            expected: "1.2",
            scenario: "dotted numeric labels",
        },
        {
            value: "Example.COM",
            expected: "example.com",
            scenario: "mixed-case ASCII labels",
        },
        {
            value: "already-ascii",
            expected: "already-ascii",
            scenario: "an already-ASCII hyphenated label",
        },
    ])("returns $expected for $scenario", ({ value, expected }) => {
        expect(fromPunycode(value)).toBe(expected);
    });

    it.each([
        { value: "a..b", scenario: "an empty label" },
        { value: "example.com.", scenario: "a trailing dot" },
        { value: ".example.com", scenario: "a leading dot" },
    ])("returns undefined for $scenario", ({ value }) => {
        expect(fromPunycode(value)).toBeUndefined();
    });
});

describe("fromPunycode without the platform URL parser", () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it("decodes labels when URL construction throws", () => {
        vi.stubGlobal(
            "URL",
            class {
                constructor() {
                    throw new TypeError("Invalid URL");
                }
            },
        );

        expect(fromPunycode("3")).toBe("3");
        expect(fromPunycode("example.com")).toBe("example.com");
        expect(fromPunycode("xn--mnchen-3ya")).toBe("münchen");
    });
});

describe("fromPunycode Unicode mapping and length", () => {
    it.each([
        {
            value: "mu\u0308nchen",
            expected: "münchen",
            scenario: "an NFD label",
        },
        {
            value: "ｅｘａｍｐｌｅ",
            expected: "example",
            scenario: "a fullwidth ASCII label",
        },
        {
            value: "ß",
            expected: "ß",
            scenario: "sharp s, not ss",
        },
        {
            value: "ς",
            expected: "ς",
            scenario: "final sigma, not sigma",
        },
        {
            value: "σ",
            expected: "σ",
            scenario: "sigma",
        },
        {
            value: "ü".repeat(57),
            expected: "ü".repeat(57),
            scenario: "a Unicode label whose encoded form is 63 characters",
        },
    ])("returns $expected for $scenario", ({ value, expected }) => {
        expect(fromPunycode(value)).toBe(expected);
    });

    it.each([
        {
            value: "ü".repeat(60),
            scenario:
                "a Unicode label whose encoded form is longer than 63 characters",
        },
        {
            value: "ü".repeat(58),
            scenario: "a Unicode label whose encoded form is 64 characters",
        },
        {
            value: [
                "a".repeat(63),
                "a".repeat(63),
                "a".repeat(63),
                "a".repeat(62),
            ].join("."),
            scenario: "an encoded domain longer than 253 characters",
        },
        {
            value: `${"a.".repeat(254)}a`,
            scenario: "a domain with more than 253 dots-and-labels in ASCII",
        },
        {
            value: "ex\u00ADample",
            scenario: "a soft hyphen, which NFKC does not strip",
        },
        {
            value: "ex\u200Bample",
            scenario: "a zero-width space, which NFKC does not strip",
        },
        {
            value: "a\u3002b",
            scenario:
                "an ideographic full stop, which NFKC does not map to a dot",
        },
    ])("returns undefined for $scenario", ({ value }) => {
        expect(fromPunycode(value)).toBeUndefined();
    });
});
