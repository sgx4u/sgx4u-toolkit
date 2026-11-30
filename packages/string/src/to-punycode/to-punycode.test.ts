import { afterEach, describe, expect, it, vi } from "vitest";
import { toPunycode } from "./to-punycode.js";
describe("toPunycode", () => {
    it("encodes a string", () => {
        expect(toPunycode("hi")).toBe("hi");
        expect(toPunycode("münchen")).toBe("xn--mnchen-3ya");
        expect(toPunycode("bücher.example")).toBe("xn--bcher-kva.example");
        expect(toPunycode(null)).toBeUndefined();
    });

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
            value: "1.2.3",
            expected: "1.2.3",
            scenario: "three numeric labels",
        },
        {
            value: "192.168.1.1",
            expected: "192.168.1.1",
            scenario: "four numeric labels",
        },
        {
            value: "0x3",
            expected: "0x3",
            scenario: "a hexadecimal-looking label",
        },
        {
            value: "Example.COM",
            expected: "example.com",
            scenario: "mixed-case ASCII labels",
        },
        {
            value: "Bücher.Example",
            expected: "xn--bcher-kva.example",
            scenario: "a mixed-case international domain",
        },
        {
            value: "HELLO",
            expected: "hello",
            scenario: "an uppercase ASCII label",
        },
        {
            value: "already-ascii",
            expected: "already-ascii",
            scenario: "an already-ASCII hyphenated label",
        },
        {
            value: "xn--mnchen-3ya",
            expected: "xn--mnchen-3ya",
            scenario: "an already-encoded punycode label",
        },
        {
            value: "XN--MNCHEN-3YA",
            expected: "xn--mnchen-3ya",
            scenario: "an uppercase punycode label",
        },
    ])("returns $expected for $scenario", ({ value, expected }) => {
        expect(toPunycode(value)).toBe(expected);
    });

    it.each([
        { value: "a..b", scenario: "an empty label" },
        { value: "example.com.", scenario: "a trailing dot" },
        { value: ".example.com", scenario: "a leading dot" },
        { value: "example.", scenario: "a single label with a trailing dot" },
    ])("returns undefined for $scenario", ({ value }) => {
        expect(toPunycode(value)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(toPunycode(null as never)).toBeUndefined();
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
            expected: undefined,
            scenario: "a combining mark",
        },
        {
            input: "مرحبا",
            expected: "xn--mgbbop3h",
            scenario: "Arabic text",
        },
        {
            input: "你好",
            expected: "xn--6qq79v",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(toPunycode(input)).toEqual(expected);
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

describe("toPunycode without the platform URL parser", () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it("encodes labels when URL construction throws", () => {
        vi.stubGlobal(
            "URL",
            class {
                constructor() {
                    throw new TypeError("Invalid URL");
                }
            },
        );

        expect(toPunycode("3")).toBe("3");
        expect(toPunycode("münchen")).toBe("xn--mnchen-3ya");
        expect(toPunycode("bücher.example")).toBe("xn--bcher-kva.example");
    });
});
