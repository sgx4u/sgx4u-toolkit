import { describe, expect, it } from "vitest";
import { surround } from "./surround.js";
describe("surround", () => {
    it("wraps with the prefix and an optional suffix", () => {
        expect(surround({ value: "a", prefix: "*" })).toBe("*a*");
        expect(surround({ value: "a", prefix: "(", suffix: ")" })).toBe("(a)");
        expect(
            surround({ value: 1 as unknown as string, prefix: "*" }),
        ).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(surround(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: { value: "", prefix: "*" },
            expected: "**",
            scenario: "an empty string",
        },
        {
            input: { value: "👨‍👩‍👧", prefix: "*" },
            expected: "*👨\u200d👩\u200d👧*",
            scenario: "a family emoji grapheme",
        },
        {
            input: { value: "e\u0301", prefix: "*" },
            expected: "*e\u0301*",
            scenario: "a combining mark",
        },
        {
            input: { value: "مرحبا", prefix: "*" },
            expected: "*مرحبا*",
            scenario: "Arabic text",
        },
        {
            input: { value: "你好", prefix: "*" },
            expected: "*你好*",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(surround(input)).toEqual(expected);
    });
});
