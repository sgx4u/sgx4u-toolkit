import fc from "fast-check";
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
            expected: "xn--9ca",
            scenario: "a decomposed acute accent",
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
        { value: "xn--é", scenario: "an encoded part with a non-ASCII digit" },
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

describe("toPunycode Unicode mapping and length", () => {
    it.each([
        {
            value: "mu\u0308nchen",
            expected: "xn--mnchen-3ya",
            scenario: "an NFD label",
        },
        {
            value: "ｅｘａｍｐｌｅ",
            expected: "example",
            scenario: "a fullwidth ASCII label",
        },
        {
            value: "ß",
            expected: "xn--zca",
            scenario: "sharp s, not ss",
        },
        {
            value: "ς",
            expected: "xn--3xa",
            scenario: "final sigma, not sigma",
        },
        {
            value: "σ",
            expected: "xn--4xa",
            scenario: "sigma",
        },
        {
            value: "ü".repeat(57),
            expected:
                "xn--tdaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
            scenario: "an encoded label of 63 characters",
        },
    ])("returns $expected for $scenario", ({ value, expected }) => {
        expect(toPunycode(value)).toBe(expected);
    });

    it.each([
        {
            value: "ü".repeat(60),
            scenario: "an encoded label longer than 63 characters",
        },
        {
            value: "ü".repeat(58),
            scenario: "an encoded label of 64 characters",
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
        expect(toPunycode(value)).toBeUndefined();
    });

    it("accepts an encoded domain of exactly 253 characters", () => {
        const value = [
            "a".repeat(63),
            "a".repeat(63),
            "a".repeat(63),
            "a".repeat(61),
        ].join(".");
        expect(value.length).toBe(253);
        expect(toPunycode(value)).toBe(value);
    });

    it("encodes a mixed Arabic and Latin label that the URL parser rejects", () => {
        expect(toPunycode("مa")).toBe("xn--a-ooc");
    });
});

const propertyParameters = { numRuns: 40, seed: 20_261_130 };
const differentialAlphabet =
    "abcdefghijklmnopqrstuvwxyzüéßςσ你مｅｘＡu\u0308e\u0301" as const;

function isIpv4Like(value: string): boolean {
    const mapped = value
        .normalize("NFKC")
        .toLocaleLowerCase("en")
        .normalize("NFKC");
    return (
        mapped.length > 0 &&
        mapped
            .split(".")
            .every(
                (label) => /^\d+$/u.test(label) || /^0x[0-9a-f]+$/u.test(label),
            )
    );
}

function urlHostname(value: string): string | undefined {
    try {
        const url = new URL(`http://${value}`);
        if (
            url.pathname !== "/" ||
            url.username !== "" ||
            url.password !== "" ||
            url.search !== "" ||
            url.hash !== "" ||
            url.port !== ""
        ) {
            return undefined;
        }

        return url.hostname;
    } catch {
        return undefined;
    }
}

function hasOverlongHostname(hostname: string): boolean {
    return (
        hostname.length > 253 ||
        hostname.split(".").some((label) => label.length > 63)
    );
}

describe("toPunycode versus the platform URL parser", () => {
    it("matches URL hostname for Unicode labels that are not IPv4-like", () => {
        fc.assert(
            fc.property(
                fc.string({
                    unit: fc.constantFrom(...differentialAlphabet),
                    minLength: 1,
                    maxLength: 16,
                }),
                (value) => {
                    if (isIpv4Like(value)) return;
                    const hostname = urlHostname(value);
                    // The URL parser also applies UTS #46 checks we do
                    // not, such as the Bidi Rule, so a rejected host is
                    // not a required undefined here.
                    if (
                        hostname === undefined ||
                        hasOverlongHostname(hostname)
                    ) {
                        return;
                    }

                    expect(toPunycode(value)).toBe(hostname);
                },
            ),
            propertyParameters,
        );
    });
});
