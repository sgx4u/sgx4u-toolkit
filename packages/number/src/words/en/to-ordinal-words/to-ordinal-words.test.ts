import { describe, expect, it } from "vitest";
import { toOrdinalWords } from "../../en.js";

describe("toOrdinalWords en", () => {
    it("covers the documented behavior", () => {
        expect(toOrdinalWords({ value: 1 })).toBe("first");
        expect(toOrdinalWords({ value: 22 })).toBe("twenty-second");
        expect(toOrdinalWords({ value: 1.5 })).toBeUndefined();
    });
});

describe("toOrdinalWords round numbers", () => {
    it.each([
        { scenario: "one hundred", value: 100, expected: "one hundredth" },
        { scenario: "twenty", value: 20, expected: "twentieth" },
        { scenario: "one thousand", value: 1000, expected: "one thousandth" },
    ])("spells $scenario as an ordinal", ({ value, expected }) => {
        expect(toOrdinalWords({ value })).toBe(expected);
    });
});
