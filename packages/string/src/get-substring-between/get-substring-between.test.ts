import { describe, expect, it } from "vitest";
import { getSubstringBetween } from "./get-substring-between.js";
describe("getSubstringBetween", () => {
    it("reads between markers", () => {
        expect(
            getSubstringBetween({ value: "a[b]c", start: "[", end: "]" }),
        ).toBe("b");
        expect(
            getSubstringBetween({ value: "abc", start: "[", end: "]" }),
        ).toBe("");
        expect(
            getSubstringBetween({
                value: "abc",
                start: "[",
                end: "]",
                missing: "whole",
            }),
        ).toBe("abc");
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(getSubstringBetween(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: { value: "", start: "[", end: "]" },
            expected: "",
            scenario: "an empty string",
        },
        {
            input: { value: "👨‍👩‍👧", start: "[", end: "]" },
            expected: "",
            scenario: "a family emoji grapheme",
        },
        {
            input: { value: "e\u0301", start: "[", end: "]" },
            expected: "",
            scenario: "a combining mark",
        },
        {
            input: { value: "مرحبا", start: "[", end: "]" },
            expected: "",
            scenario: "Arabic text",
        },
        {
            input: { value: "你好", start: "[", end: "]" },
            expected: "",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(getSubstringBetween(input)).toEqual(expected);
    });
});

describe("getSubstringBetween missing markers", () => {
    it.each([
        {
            value: "a [b",
            missing: "empty",
            expected: "",
            scenario: "an end marker that is missing",
        },
        {
            value: "a [b",
            missing: "whole",
            expected: "a [b",
            scenario: "an end marker that is missing with whole",
        },
        {
            value: "a b]",
            missing: "whole",
            expected: "a b]",
            scenario: "a start marker that is missing with whole",
        },
    ])(
        "returns the right text for $scenario",
        ({ value, missing, expected }) => {
            expect(
                getSubstringBetween({
                    value,
                    start: "[",
                    end: "]",
                    missing: missing as "empty",
                }),
            ).toBe(expected);
        },
    );
});
