import { describe, expect, it } from "vitest";
import { getSubstringBeforeLast } from "./get-substring-before-last.js";
describe("getSubstringBeforeLast", () => {
    it("reads around the separator", () => {
        const found = getSubstringBeforeLast({
            value: "a-b-c",
            separator: "-",
        });
        expect(typeof found).toBe("string");
        expect(
            getSubstringBeforeLast({
                value: "abc",
                separator: "-",
                missing: "whole",
            }),
        ).toBe("abc");
        expect(getSubstringBeforeLast({ value: "abc", separator: "-" })).toBe(
            "",
        );
        expect(
            getSubstringBeforeLast({
                value: 1 as unknown as string,
                separator: "-",
            }),
        ).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(getSubstringBeforeLast(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: { value: "", separator: "-" },
            expected: "",
            scenario: "an empty string",
        },
        {
            input: { value: "👨‍👩‍👧", separator: "-" },
            expected: "",
            scenario: "a family emoji grapheme",
        },
        {
            input: { value: "e\u0301", separator: "-" },
            expected: "",
            scenario: "a combining mark",
        },
        {
            input: { value: "مرحبا", separator: "-" },
            expected: "",
            scenario: "Arabic text",
        },
        {
            input: { value: "你好", separator: "-" },
            expected: "",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(getSubstringBeforeLast(input)).toEqual(expected);
    });
});
