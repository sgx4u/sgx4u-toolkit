import { describe, expect, it } from "vitest";
import { splitOnce } from "./split-once.js";
describe("splitOnce", () => {
    it("splits once from either end", () => {
        expect(splitOnce({ value: "a-b-c", separator: "-" })).toEqual([
            "a",
            "b-c",
        ]);
        expect(
            splitOnce({ value: "a-b-c", separator: "-", from: "end" }),
        ).toEqual(["a-b", "c"]);
        expect(splitOnce({ value: "abc", separator: "-" })).toBeUndefined();
        expect(() => splitOnce({ value: "a", separator: "" })).toThrow(
            RangeError,
        );
        expect(
            splitOnce({ value: 1 as unknown as string, separator: "-" }),
        ).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(splitOnce(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: { value: "", separator: "-" },
            expected: undefined,
            scenario: "an empty string",
        },
        {
            input: { value: "👨‍👩‍👧", separator: "-" },
            expected: undefined,
            scenario: "a family emoji grapheme",
        },
        {
            input: { value: "e\u0301", separator: "-" },
            expected: undefined,
            scenario: "a combining mark",
        },
        {
            input: { value: "مرحبا", separator: "-" },
            expected: undefined,
            scenario: "Arabic text",
        },
        {
            input: { value: "你好", separator: "-" },
            expected: undefined,
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(splitOnce(input)).toEqual(expected);
    });
    it("throws when separator is empty", () => {
        expect(() => splitOnce({ value: "a-b-c", separator: "" })).toThrow(
            RangeError,
        );
    });
});
