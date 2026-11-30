import { describe, expect, it } from "vitest";
import { isSemVer } from "./is-sem-ver.js";
describe("isSemVer", () => {
    it("accepts SemVer 2", () => {
        expect(isSemVer("1.2.3")).toBe(true);
        expect(isSemVer("1.2.3-alpha.1+build")).toBe(true);
        expect(isSemVer("v1.2.3")).toBe(false);
        expect(isSemVer(null)).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isSemVer(null as never)).toBe(false);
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
        expect(isSemVer(input)).toEqual(expected);
    });
});

describe("isSemVer prefix option", () => {
    it.each([
        {
            value: "v1.2.3",
            options: { allowPrefixV: true },
            expected: true,
            scenario: "a prefixed version when allowed",
        },
        {
            value: "1.2.3",
            options: { allowPrefixV: true },
            expected: true,
            scenario: "a plain version when prefixes are allowed",
        },
        {
            value: "v1.2.3",
            options: {},
            expected: false,
            scenario: "a prefixed version when not allowed",
        },
        {
            value: "x1.2.3",
            options: { allowPrefixV: true },
            expected: false,
            scenario: "another prefix",
        },
    ])("returns $expected for $scenario", ({ value, options, expected }) => {
        expect(isSemVer({ value, ...options })).toBe(expected);
    });
});
