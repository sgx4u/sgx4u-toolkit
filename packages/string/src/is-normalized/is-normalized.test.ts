import { describe, expect, it } from "vitest";
import { isNormalized } from "./is-normalized.js";

describe("isNormalized", () => {
    it("compares a string with its normalized form", () => {
        expect(isNormalized("é")).toBe(true);
        expect(isNormalized("e\u0301")).toBe(false);
        expect(isNormalized({ value: "e\u0301", form: "NFD" })).toBe(true);
        expect(isNormalized({ value: "é", form: "NFD" })).toBe(false);
        expect(isNormalized("")).toBe(true);
        expect(isNormalized(null as never)).toBe(false);
        expect(isNormalized(new String("é") as never)).toBe(false);
    });

    it("rejects an unknown form", () => {
        expect(() =>
            isNormalized({ value: "a", form: "NFX" as "NFC" }),
        ).toThrow(RangeError);
        expect(() =>
            isNormalized({ value: "a", form: 1 as unknown as "NFC" }),
        ).toThrow(TypeError);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isNormalized(null as never)).toBe(false);
    });
    it.each([
        {
            input: "",
            expected: true,
            scenario: "an empty string",
        },
        {
            input: "👨‍👩‍👧",
            expected: true,
            scenario: "a family emoji grapheme",
        },
        {
            input: "e\u0301",
            expected: false,
            scenario: "a combining mark",
        },
        {
            input: "مرحبا",
            expected: true,
            scenario: "Arabic text",
        },
        {
            input: "你好",
            expected: true,
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(isNormalized(input)).toEqual(expected);
    });
});
