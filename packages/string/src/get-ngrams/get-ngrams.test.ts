import { describe, expect, it } from "vitest";
import { getNgrams } from "./get-ngrams.js";
describe("getNgrams", () => {
    it("returns overlapping slices", () => {
        expect(getNgrams("abcd")).toEqual(["ab", "bc", "cd"]);
        expect(getNgrams({ value: "ab", size: 5 })).toEqual([]);
        expect(() => getNgrams({ value: "ab", size: 0 })).toThrow(RangeError);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(getNgrams(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: "",
            expected: [],
            scenario: "an empty string",
        },
        {
            input: "👨‍👩‍👧",
            expected: [],
            scenario: "a family emoji grapheme",
        },
        {
            input: "e\u0301",
            expected: [],
            scenario: "a combining mark",
        },
        {
            input: "مرحبا",
            expected: ["مر", "رح", "حب", "با"],
            scenario: "Arabic text",
        },
        {
            input: "你好",
            expected: ["你好"],
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(getNgrams(input)).toEqual(expected);
    });
    it("throws when unit is unknown", () => {
        expect(() => getNgrams({ value: "a", unit: "nope" as never })).toThrow(
            RangeError,
        );
    });
});
