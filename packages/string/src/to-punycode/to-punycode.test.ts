import { describe, expect, it } from "vitest";
import { toPunycode } from "./to-punycode.js";
describe("toPunycode", () => {
    it("encodes a string", () => {
        expect(toPunycode("hi")).toBe("hi");
        expect(toPunycode("münchen")).toBe("xn--mnchen-3ya");
        expect(toPunycode("bücher.example")).toBe("xn--bcher-kva.example");
        expect(toPunycode(null)).toBeUndefined();
    });

    // toPunycode uses URL hostname parsing, so "3" currently becomes "0.0.0.3".
    it.todo("keeps a numeric label as a label instead of expanding it as IPv4");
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
