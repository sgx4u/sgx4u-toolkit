import { describe, expect, it } from "vitest";
import { isFQDN } from "./is-fqdn.js";
describe("isFQDN", () => {
    it("accepts hostnames", () => {
        expect(isFQDN("example.com")).toBe(true);
        expect(isFQDN("localhost")).toBe(false);
        expect(
            isFQDN({ value: "localhost", requireTopLevelDomain: false }),
        ).toBe(true);
        expect(isFQDN("https://example.com")).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isFQDN(null as never)).toBe(false);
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
        expect(isFQDN(input)).toEqual(expected);
    });
});

describe("isFQDN option and label rules", () => {
    it.each([
        {
            value: "*.example.com",
            options: {},
            expected: false,
            scenario: "a wildcard that is not allowed",
        },
        {
            value: "*.example.com",
            options: { allowWildcard: true },
            expected: true,
            scenario: "an allowed wildcard",
        },
        {
            value: "*.",
            options: { allowWildcard: true },
            expected: false,
            scenario: "a wildcard with nothing after it",
        },
        {
            value: "a*.example.com",
            options: {},
            expected: false,
            scenario: "a star inside a label",
        },
        {
            value: ".example.com",
            options: {},
            expected: false,
            scenario: "a leading dot",
        },
        {
            value: "example.com.",
            options: {},
            expected: false,
            scenario: "a trailing dot",
        },
        {
            value: "a..example.com",
            options: {},
            expected: false,
            scenario: "an empty label",
        },
        {
            value: "a_b.example.com",
            options: {},
            expected: false,
            scenario: "an underscore that is not allowed",
        },
        {
            value: "a_b.example.com",
            options: { allowUnderscore: true },
            expected: true,
            scenario: "an allowed underscore",
        },
        {
            value: "localhost",
            options: { requireTopLevelDomain: false },
            expected: true,
            scenario: "a single label when no top level domain is required",
        },
        {
            value: "example.xn--p1ai",
            options: {},
            expected: true,
            scenario: "a punycode top level domain",
        },
        {
            value: "example.c0m",
            options: {},
            expected: false,
            scenario: "a top level domain with a digit",
        },
        {
            value: "example.a",
            options: {},
            expected: false,
            scenario: "a one letter top level domain",
        },
        {
            value: `${"a".repeat(64)}.example.com`,
            options: {},
            expected: false,
            scenario: "a label longer than 63 characters",
        },
        {
            value: `${"a".repeat(63)}.example.com`,
            options: {},
            expected: true,
            scenario: "a label of exactly 63 characters",
        },
    ])("returns $expected for $scenario", ({ value, options, expected }) => {
        expect(isFQDN({ value, ...options })).toBe(expected);
    });
});

describe("isFQDN options", () => {
    it.each([
        {
            input: "example.com",
            expected: true,
            scenario: "a domain with a top level domain",
        },
        {
            input: { value: "localhost", requireTopLevelDomain: false },
            expected: true,
            scenario: "a single label when no top level domain is required",
        },
    ])("returns $expected for $scenario", ({ input, expected }) => {
        expect(isFQDN(input as never)).toBe(expected);
    });
});
