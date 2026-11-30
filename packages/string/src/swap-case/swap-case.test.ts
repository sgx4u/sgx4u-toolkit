import { describe, expect, it } from "vitest";
import { swapCase } from "./swap-case.js";

describe("swapCase", () => {
    it("flips cased letters", () => {
        expect(swapCase("Hello")).toBe("hELLO");
        expect(swapCase("123")).toBe("123");
        expect(swapCase("")).toBe("");
        expect(swapCase(null as unknown as string)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(swapCase(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: "",
            expected: "",
            scenario: "an empty string",
        },
        {
            input: "👨‍👩‍👧",
            expected: "👨\u200d👩\u200d👧",
            scenario: "a family emoji grapheme",
        },
        {
            input: "e\u0301",
            expected: "E\u0301",
            scenario: "a combining mark",
        },
        {
            input: "مرحبا",
            expected: "مرحبا",
            scenario: "Arabic text",
        },
        {
            input: "你好",
            expected: "你好",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(swapCase(input)).toEqual(expected);
    });
    it("throws when locale is empty or not text", () => {
        expect(() => swapCase({ value: "a", locale: "" })).toThrow(RangeError);
        expect(() => swapCase({ value: "a", locale: 1 as never })).toThrow(
            TypeError,
        );
    });
});
