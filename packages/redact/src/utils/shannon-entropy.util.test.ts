import { describe, expect, it } from "vitest";
import { measureShannonEntropy } from "./shannon-entropy.util.js";

describe("measureShannonEntropy", () => {
    it.each([
        { scenario: "an empty string", value: "", expected: 0 },
        { scenario: "one repeated character", value: "aaaa", expected: 0 },
        { scenario: "two characters, evenly", value: "abab", expected: 1 },
        { scenario: "four distinct characters", value: "abcd", expected: 2 },
    ])("is $expected for $scenario", ({ value, expected }) => {
        expect(measureShannonEntropy(value)).toBeCloseTo(expected, 10);
    });
});
