import { describe, expect, it } from "vitest";
import { findClosestMatches } from "./find-closest-matches.js";
describe("findClosestMatches", () => {
    it("returns the best matches first", () => {
        const matches = findClosestMatches({
            value: "cat",
            candidates: ["car", "dog", "cab"],
            limit: 2,
        });
        expect(matches?.[0]?.value).toBe("car");
        expect(matches?.length).toBeLessThanOrEqual(2);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(findClosestMatches(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: {
                value: "",
                candidates: ["car", "dog", "cot"],
                limit: 2,
            },
            expected: [
                { value: "car", index: 0, score: 0 },
                { value: "dog", index: 1, score: 0 },
            ],
            scenario: "an empty string",
        },
        {
            input: {
                value: "👨‍👩‍👧",
                candidates: ["car", "dog", "cot"],
                limit: 2,
            },
            expected: [
                { value: "car", index: 0, score: 0 },
                { value: "dog", index: 1, score: 0 },
            ],
            scenario: "a family emoji grapheme",
        },
        {
            input: {
                value: "e\u0301",
                candidates: ["car", "dog", "cot"],
                limit: 2,
            },
            expected: [
                { value: "car", index: 0, score: 0 },
                { value: "dog", index: 1, score: 0 },
            ],
            scenario: "a combining mark",
        },
        {
            input: {
                value: "مرحبا",
                candidates: ["car", "dog", "cot"],
                limit: 2,
            },
            expected: [
                { value: "car", index: 0, score: 0 },
                { value: "dog", index: 1, score: 0 },
            ],
            scenario: "Arabic text",
        },
        {
            input: {
                value: "你好",
                candidates: ["car", "dog", "cot"],
                limit: 2,
            },
            expected: [
                { value: "car", index: 0, score: 0 },
                { value: "dog", index: 1, score: 0 },
            ],
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(findClosestMatches(input)).toEqual(expected);
    });
});

describe("findClosestMatches candidate handling", () => {
    it("throws a TypeError when candidates is not an array", () => {
        expect(() =>
            findClosestMatches({ value: "a", candidates: "abc" as never }),
        ).toThrow(TypeError);
    });

    it("skips candidates that are not strings", () => {
        expect(
            findClosestMatches({
                value: "apple",
                candidates: [1, null, "apple"] as never,
            })?.map((match) => match.value),
        ).toEqual(["apple"]);
    });

    it("skips candidates scoring below the minimum", () => {
        expect(
            findClosestMatches({
                value: "apple",
                candidates: ["zzzzz"],
                minimumScore: 0.9,
            }),
        ).toEqual([]);
    });
});
