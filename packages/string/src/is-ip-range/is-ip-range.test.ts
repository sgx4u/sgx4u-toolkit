import { describe, expect, it } from "vitest";
import { isIPRange } from "./is-ip-range.js";
describe("isIPRange", () => {
    it("accepts CIDR", () => {
        expect(isIPRange("127.0.0.1/24")).toBe(true);
        expect(isIPRange("::1/128")).toBe(true);
        expect(isIPRange("127.0.0.1/33")).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isIPRange(null as never)).toBe(false);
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
        expect(isIPRange(input)).toEqual(expected);
    });
});

describe("isIPRange prefix and address", () => {
    it.each([
        { value: "1.2.3.4/abc", scenario: "a prefix that is not a number" },
        { value: "1.2.3.4/01", scenario: "a prefix with a leading zero" },
        { value: "nope/24", scenario: "an address that is not an IP" },
    ])("returns false for $scenario", ({ value }) => {
        expect(isIPRange(value)).toBe(false);
    });
});
