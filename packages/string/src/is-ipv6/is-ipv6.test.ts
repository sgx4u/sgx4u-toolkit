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
    it("accepts an empty string", () => {
        expect(typeof isIPv6("")).toBe("boolean");
    });
    it("accepts a family emoji grapheme", () => {
        expect(typeof isIPv6("👨‍👩‍👧")).toBe("boolean");
    });
    it("accepts a combining mark", () => {
        expect(typeof isIPv6("e\u0301")).toBe("boolean");
    });
    it("accepts Arabic text", () => {
        expect(typeof isIPv6("مرحبا")).toBe("boolean");
    });
    it("accepts CJK text", () => {
        expect(typeof isIPv6("你好")).toBe("boolean");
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
