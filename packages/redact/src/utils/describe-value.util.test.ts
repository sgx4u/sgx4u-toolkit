import { describe, expect, it } from "vitest";
import { describeValue } from "./describe-value.util.js";

describe("describeValue", () => {
    it.each([
        { scenario: "a string, quoted", value: 'a"b', expected: '"a\\"b"' },
        { scenario: "null", value: null, expected: "null" },
        { scenario: "an array", value: [1], expected: "an array" },
        { scenario: "an object", value: {}, expected: "object" },
        { scenario: "undefined", value: undefined, expected: "undefined" },
        { scenario: "a number", value: 1, expected: "number" },
    ])("describes $scenario", ({ value, expected }) => {
        expect(describeValue(value)).toBe(expected);
    });
});
