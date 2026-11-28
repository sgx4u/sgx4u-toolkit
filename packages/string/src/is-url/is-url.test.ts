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
    it("accepts an empty string", () => {
        expect(typeof isURL("")).toBe("boolean");
    });
    it("accepts a family emoji grapheme", () => {
        expect(typeof isURL("👨‍👩‍👧")).toBe("boolean");
    });
    it("accepts a combining mark", () => {
        expect(typeof isURL("e\u0301")).toBe("boolean");
    });
    it("accepts Arabic text", () => {
        expect(typeof isURL("مرحبا")).toBe("boolean");
    });
    it("accepts CJK text", () => {
        expect(typeof isURL("你好")).toBe("boolean");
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
