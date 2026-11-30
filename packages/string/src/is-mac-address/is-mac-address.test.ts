import { describe, expect, it } from "vitest";
import { isMACAddress } from "./is-mac-address.js";
describe("isMACAddress", () => {
    it("accepts the common formats", () => {
        expect(isMACAddress("aa:bb:cc:dd:ee:ff")).toBe(true);
        expect(isMACAddress("aabb.ccdd.eeff")).toBe(true);
        expect(isMACAddress({ value: "aabbccddeeff", format: "bare" })).toBe(
            true,
        );
        expect(isMACAddress("nope")).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isMACAddress(null as never)).toBe(false);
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
        expect(isMACAddress(input)).toEqual(expected);
    });
});
