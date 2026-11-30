import { describe, expect, it } from "vitest";
import { isIPv6 } from "./is-ipv6.js";
describe("isIPv6", () => {
    it("accepts compressed addresses", () => {
        expect(isIPv6("::1")).toBe(true);
        expect(isIPv6("2001:db8::1")).toBe(true);
        expect(isIPv6("gggg::")).toBe(false);
        expect(isIPv6(null)).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isIPv6(null as never)).toBe(false);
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
        expect(isIPv6(input)).toEqual(expected);
    });
});

describe("isIPv6 structure", () => {
    it.each([
        { value: "1::2::3", expected: false, scenario: "two compressions" },
        {
            value: "::ffff:1.2.3.4",
            expected: true,
            scenario: "an embedded IPv4 address at the end",
        },
        {
            value: "1.2.3.4::",
            expected: false,
            scenario: "an IPv4 part that is not last",
        },
        {
            value: "::1.2.3",
            expected: false,
            scenario: "an embedded IPv4 address that is invalid",
        },
        {
            value: "1:2:3:4:5:6:7:8",
            expected: true,
            scenario: "eight full groups",
        },
        {
            value: "1:2:3:4:5:6:7",
            expected: false,
            scenario: "seven groups without compression",
        },
        {
            value: "1:2:3:4:5:6:7::8",
            expected: false,
            scenario: "compression that stands for no group",
        },
        {
            value: "1::8",
            expected: true,
            scenario: "compression between two groups",
        },
    ])("returns $expected for $scenario", ({ value, expected }) => {
        expect(isIPv6(value)).toBe(expected);
    });
});
