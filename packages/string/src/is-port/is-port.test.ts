import { describe, expect, it } from "vitest";
import { isPort } from "./is-port.js";
describe("isPort", () => {
    it("accepts 0 through 65535", () => {
        expect(isPort("0")).toBe(true);
        expect(isPort("65535")).toBe(true);
        expect(isPort("65536")).toBe(false);
        expect(isPort("08")).toBe(false);
        expect(isPort(null)).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isPort(null as never)).toBe(false);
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
        expect(isPort(input)).toEqual(expected);
    });
});
