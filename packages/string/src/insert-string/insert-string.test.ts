import { describe, expect, it } from "vitest";
import { insertString } from "./insert-string.js";
describe("insertString", () => {
    it("inserts and clamps", () => {
        expect(insertString({ value: "ac", index: 1, insertion: "b" })).toBe(
            "abc",
        );
        expect(insertString({ value: "a", index: 9, insertion: "b" })).toBe(
            "ab",
        );
        expect(
            insertString({
                value: 1 as unknown as string,
                index: 0,
                insertion: "b",
            }),
        ).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(insertString(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: { value: "", index: 1, insertion: "b" },
            expected: "b",
            scenario: "an empty string",
        },
        {
            input: { value: "👨‍👩‍👧", index: 1, insertion: "b" },
            expected: "👨\u200d👩\u200d👧b",
            scenario: "a family emoji grapheme",
        },
        {
            input: { value: "e\u0301", index: 1, insertion: "b" },
            expected: "e\u0301b",
            scenario: "a combining mark",
        },
        {
            input: { value: "مرحبا", index: 1, insertion: "b" },
            expected: "مbرحبا",
            scenario: "Arabic text",
        },
        {
            input: { value: "你好", index: 1, insertion: "b" },
            expected: "你b好",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(insertString(input)).toEqual(expected);
    });
    it("throws when unit is unknown", () => {
        expect(() =>
            insertString({
                value: "ac",
                index: 1,
                insertion: "b",
                unit: "nope" as never,
            }),
        ).toThrow(RangeError);
    });
});

describe("insertString index clamping", () => {
    it("treats a negative index past the start as the start", () => {
        expect(
            insertString({ value: "abc", index: -100, insertion: "x" }),
        ).toBe("xabc");
    });
});
