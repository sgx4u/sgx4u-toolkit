import { describe, expect, it } from "vitest";
import { isURL } from "./is-url.js";
describe("isURL", () => {
    it("uses the URL parser and the default allow list", () => {
        expect(isURL("https://example.com")).toBe(true);
        expect(isURL("http://example.com/a")).toBe(true);
        expect(isURL("ftp://example.com")).toBe(false);
        expect(isURL("example.com")).toBe(false);
        expect(isURL({ value: "example.com", requireProtocol: false })).toBe(
            true,
        );
        expect(isURL("https://localhost")).toBe(false);
        expect(
            isURL({
                value: "https://localhost",
                allowLocalhost: true,
                requireTopLevelDomain: false,
            }),
        ).toBe(true);
        expect(isURL(null)).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isURL(null as never)).toBe(false);
    });
    it.each([
        {
            input: "",
            expected: false,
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
        expect(isURL(input)).toEqual(expected);
    });
});

describe("isURL options and hosts", () => {
    it.each([
        {
            value: "https://user:secret@example.com",
            options: {},
            expected: false,
            scenario: "credentials that are not allowed",
        },
        {
            value: "https://user:secret@example.com",
            options: { allowCredentials: true },
            expected: true,
            scenario: "allowed credentials",
        },
        {
            value: "mailto:a@b.com",
            options: { protocols: ["mailto"] },
            expected: false,
            scenario: "a URL with no host",
        },
        {
            value: "http://intranet",
            options: { requireTopLevelDomain: false },
            expected: true,
            scenario:
                "a single label host when no top level domain is required",
        },
        {
            value: "http://intranet",
            options: {},
            expected: false,
            scenario: "a single label host by default",
        },
        {
            value: "https://example.xn--p1ai",
            options: {},
            expected: true,
            scenario: "a punycode top level domain",
        },
        {
            value: "https://example.c0m",
            options: {},
            expected: false,
            scenario: "a top level domain with a digit",
        },
        {
            value: "https://example..com",
            options: {},
            expected: false,
            scenario: "an empty label",
        },
        {
            value: "example.com",
            options: { requireProtocol: false },
            expected: true,
            scenario: "no protocol when it is not required",
        },
        {
            value: "example.com",
            options: {},
            expected: false,
            scenario: "no protocol by default",
        },
        {
            value: "http://localhost",
            options: { allowLocalhost: true },
            expected: true,
            scenario: "allowed localhost",
        },
        {
            value: "http://127.0.0.1",
            options: { allowIP: true },
            expected: true,
            scenario: "an allowed IPv4 host",
        },
        {
            value: "http://[::1]",
            options: { allowIP: true },
            expected: true,
            scenario: "an allowed bracketed IPv6 host",
        },
        {
            value: "ftp://example.com",
            options: { protocols: ["FTP:"] },
            expected: true,
            scenario: "a protocol written with a colon and capitals",
        },
    ])("returns $expected for $scenario", ({ value, options, expected }) => {
        expect(isURL({ value, ...options })).toBe(expected);
    });

    it("throws a TypeError when a protocol is not a string", () => {
        expect(() =>
            isURL({ value: "http://a.com", protocols: [5] as never }),
        ).toThrow(TypeError);
    });
});

describe("isURL options", () => {
    it.each([
        {
            input: "https://example.com/path?q=1#h",
            expected: true,
            scenario: "an https address with a path, query, and fragment",
        },
        {
            input: "ftp://example.com",
            expected: false,
            scenario: "a protocol outside the default list",
        },
        {
            input: { value: "example.com", requireProtocol: false },
            expected: true,
            scenario: "an address without a protocol when none is required",
        },
        {
            input: {
                value: "http://127.0.0.1",
                allowIP: true,
                requireTopLevelDomain: false,
            },
            expected: true,
            scenario: "an IPv4 host when IPs are allowed",
        },
        {
            input: {
                value: "http://[::1]",
                allowIP: true,
                requireTopLevelDomain: false,
            },
            expected: true,
            scenario: "an IPv6 host when IPs are allowed",
        },
        {
            input: {
                value: "http://localhost",
                allowLocalhost: true,
                requireTopLevelDomain: false,
            },
            expected: true,
            scenario: "localhost when it is allowed",
        },
        {
            input: {
                value: "https://user:pass@example.com",
                allowCredentials: true,
            },
            expected: true,
            scenario: "credentials when they are allowed",
        },
        {
            input: { value: "https://example.com.", protocols: ["HTTPS:"] },
            expected: true,
            scenario: "a trailing dot and an uppercase protocol with a colon",
        },
        {
            input: "not a url",
            expected: false,
            scenario: "text that is not an address",
        },
    ])("returns $expected for $scenario", ({ input, expected }) => {
        expect(isURL(input as never)).toBe(expected);
    });

    it.each([
        {
            protocols: "http",
            errorClass: TypeError,
            scenario: "protocols that are not a list",
        },
        {
            protocols: [""],
            errorClass: RangeError,
            scenario: "an empty protocol name",
        },
    ])("throws for $scenario", ({ protocols, errorClass }) => {
        expect(() =>
            isURL({
                value: "https://example.com",
                protocols: protocols as never,
            }),
        ).toThrow(errorClass);
    });
});
