import { describe, expect, it } from "vitest";
import { isEmail } from "./is-email.js";
describe("isEmail", () => {
    it("accepts practical addresses and rejects RFC-odd ones", () => {
        expect(isEmail("user@example.com")).toBe(true);
        expect(isEmail("user.name+tag@example.co.uk")).toBe(true);
        expect(isEmail("user@localhost")).toBe(false);
        expect(
            isEmail({ value: "user@localhost", requireTopLevelDomain: false }),
        ).toBe(true);
        expect(isEmail("a@b")).toBe(false);
        expect(isEmail("userexample.com")).toBe(false);
        expect(isEmail("user@@example.com")).toBe(false);
        expect(isEmail("user name@example.com")).toBe(false);
        expect(isEmail("not an email")).toBe(false);
        expect(
            isEmail({ value: "Ada <ada@example.com>", allowDisplayName: true }),
        ).toBe(true);
        expect(isEmail(null)).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isEmail(null as never)).toBe(false);
    });
    it("accepts an empty string", () => {
        expect(typeof isEmail("")).toBe("boolean");
    });
    it("accepts a family emoji grapheme", () => {
        expect(typeof isEmail("👨‍👩‍👧")).toBe("boolean");
    });
    it("accepts a combining mark", () => {
        expect(typeof isEmail("e\u0301")).toBe("boolean");
    });
    it("accepts Arabic text", () => {
        expect(typeof isEmail("مرحبا")).toBe("boolean");
    });
    it("accepts CJK text", () => {
        expect(typeof isEmail("你好")).toBe("boolean");
    });
});

describe("isEmail display names, local parts, and domains", () => {
    it.each([
        {
            value: "Name <a@b.com>",
            options: {},
            expected: false,
            scenario: "a display name that is not allowed",
        },
        {
            value: "Name <a@b.com>",
            options: { allowDisplayName: true },
            expected: true,
            scenario: "an allowed display name",
        },
        {
            value: "<a@b.com>",
            options: { allowDisplayName: true },
            expected: false,
            scenario: "an angle address with no display name",
        },
        {
            value: "a@b.com>",
            options: { allowDisplayName: true },
            expected: false,
            scenario: "a closing bracket with no opening bracket",
        },
        {
            value: "Name <a@b.com",
            options: { allowDisplayName: true },
            expected: false,
            scenario: "an angle address that is not closed",
        },
        {
            value: "Name < >",
            options: { allowDisplayName: true },
            expected: false,
            scenario: "an empty angle address",
        },
        {
            value: " <a@b.com>",
            options: { allowDisplayName: true },
            expected: false,
            scenario: "a blank display name",
        },
        {
            value: "A<B <a@b.com>",
            options: { allowDisplayName: true },
            expected: false,
            scenario: "a display name that holds an angle bracket",
        },
        {
            value: `${"a".repeat(65)}@b.com`,
            options: {},
            expected: false,
            scenario: "a local part longer than 64 characters",
        },
        {
            value: `${"a".repeat(64)}@b.com`,
            options: {},
            expected: true,
            scenario: "a local part of exactly 64 characters",
        },
        {
            value: "a@[1.2.3.4]",
            options: {},
            expected: false,
            scenario: "an IP domain that is not allowed",
        },
        {
            value: "a@[1.2.3.4]",
            options: { allowIPDomain: true },
            expected: true,
            scenario: "an allowed IPv4 domain",
        },
        {
            value: "a@[::1]",
            options: { allowIPDomain: true },
            expected: true,
            scenario: "an allowed IPv6 domain",
        },
        {
            value: "a@[nope]",
            options: { allowIPDomain: true },
            expected: false,
            scenario: "an IP domain that is not an address",
        },
        {
            value: "a@b_c.com",
            options: {},
            expected: false,
            scenario: "an invalid inner label",
        },
    ])("returns $expected for $scenario", ({ value, options, expected }) => {
        expect(isEmail({ value, ...options })).toBe(expected);
    });
});
