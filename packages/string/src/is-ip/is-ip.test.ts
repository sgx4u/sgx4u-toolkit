import { describe, expect, it } from "vitest";
import { isIP } from "./is-ip.js";
describe("isIP", () => {
    it("accepts either version", () => {
        expect(isIP("127.0.0.1")).toBe(true);
        expect(isIP("::1")).toBe(true);
        expect(isIP({ value: "::1", version: 4 })).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isIP(null as never)).toBe(false);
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
        expect(isIP(input)).toEqual(expected);
    });
});

describe("isIP version option", () => {
    it.each([
        { version: 5, scenario: "a number that is not 4 or 6" },
        { version: "v4", scenario: "a string that is not any" },
    ])("throws a RangeError for $scenario", ({ version }) => {
        expect(() => isIP({ value: "1.1.1.1", version } as never)).toThrow(
            RangeError,
        );
    });

    it("throws a TypeError when the version is not a number or string", () => {
        expect(() => isIP({ value: "1.1.1.1", version: {} } as never)).toThrow(
            TypeError,
        );
    });
});

describe("isIP versions", () => {
    it.each([
        {
            value: "127.0.0.1",
            version: 4,
            expected: true,
            scenario: "an IPv4 address with version 4",
        },
        {
            value: "::1",
            version: 6,
            expected: true,
            scenario: "an IPv6 address with version 6",
        },
        {
            value: "127.0.0.1",
            version: "any",
            expected: true,
            scenario: "an IPv4 address with any version",
        },
        {
            value: "::1",
            version: "any",
            expected: true,
            scenario: "an IPv6 address with any version",
        },
    ])("returns $expected for $scenario", ({ value, version, expected }) => {
        expect(isIP({ value, version: version as never })).toBe(expected);
    });
});
