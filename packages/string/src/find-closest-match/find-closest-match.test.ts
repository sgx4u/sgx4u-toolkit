import { describe, expect, it } from "vitest";
import { findClosestMatch } from "./find-closest-match.js";
describe("findClosestMatch", () => {
    it("picks the highest score and the earlier tie", () => {
        expect(
            findClosestMatch({ value: "cat", candidates: ["car", "dog"] })
                ?.value,
        ).toBe("car");
        expect(
            findClosestMatch({ value: "cat", candidates: [] }),
        ).toBeUndefined();
        expect(
            findClosestMatch({
                value: 1 as unknown as string,
                candidates: ["a"],
            }),
        ).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(findClosestMatch(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: {
                value: "",
                candidates: ["car", "dog", "cat"],
            },
            expected: { value: "car", index: 0, score: 0 },
            scenario: "an empty string",
        },
        {
            input: {
                value: "👨‍👩‍👧",
                candidates: ["car", "dog", "cat"],
            },
            expected: { value: "car", index: 0, score: 0 },
            scenario: "a family emoji grapheme",
        },
        {
            input: {
                value: "e\u0301",
                candidates: ["car", "dog", "cat"],
            },
            expected: { value: "car", index: 0, score: 0 },
            scenario: "a combining mark",
        },
        {
            input: {
                value: "مرحبا",
                candidates: ["car", "dog", "cat"],
            },
            expected: { value: "car", index: 0, score: 0 },
            scenario: "Arabic text",
        },
        {
            input: {
                value: "你好",
                candidates: ["car", "dog", "cat"],
            },
            expected: { value: "car", index: 0, score: 0 },
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(findClosestMatch(input)).toEqual(expected);
    });
});

describe("findClosestMatch candidate handling", () => {
    it("throws a TypeError when candidates is not an array", () => {
        expect(() =>
            findClosestMatch({ value: "a", candidates: "abc" as never }),
        ).toThrow(TypeError);
    });

    it("skips candidates that are not strings", () => {
        expect(
            findClosestMatch({
                value: "apple",
                candidates: [1, null, "apple"] as never,
            })?.value,
        ).toBe("apple");
    });

    it("skips candidates scoring below the minimum", () => {
        expect(
            findClosestMatch({
                value: "apple",
                candidates: ["zzzzz"],
                minimumScore: 0.9,
            }),
        ).toBeUndefined();
    });
});
