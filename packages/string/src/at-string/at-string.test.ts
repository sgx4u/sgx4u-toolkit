import { describe, expect, it } from "vitest";
import { atString } from "./at-string.js";
describe("atString", () => {
    it("returns one unit", () => {
        expect(atString({ value: "hi", index: 0 })).toBe("h");
        expect(atString({ value: "hi", index: -1 })).toBe("i");
        expect(atString({ value: "hi", index: 5 })).toBeUndefined();
        expect(atString({ value: "👨‍👩‍👧‍👦", index: 0 })).toBe("👨‍👩‍👧‍👦");
        expect(
            atString({ value: 1 as unknown as string, index: 0 }),
        ).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(atString(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: { value: "", index: 0 },
            expected: undefined,
            scenario: "an empty string",
        },
        {
            input: { value: "👨‍👩‍👧", index: 0 },
            expected: "👨\u200d👩\u200d👧",
            scenario: "a family emoji grapheme",
        },
        {
            input: { value: "e\u0301", index: 0 },
            expected: "e\u0301",
            scenario: "a combining mark",
        },
        {
            input: { value: "مرحبا", index: 0 },
            expected: "م",
            scenario: "Arabic text",
        },
        {
            input: { value: "你好", index: 0 },
            expected: "你",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(atString(input)).toEqual(expected);
    });
    it("throws when unit is unknown", () => {
        expect(() =>
            atString({ value: "hi", index: 0, unit: "nope" as never }),
        ).toThrow(RangeError);
    });
});
