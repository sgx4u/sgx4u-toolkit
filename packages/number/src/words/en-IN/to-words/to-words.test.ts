import { describe, expect, it } from "vitest";
import { toWords } from "../../en-IN.js";

describe("toWords en-IN", () => {
    it("covers the documented behavior", () => {
        expect(toWords({ value: 100000 })).toBe("one lakh");
        expect(toWords({ value: 0 })).toBe("zero");
        expect(toWords({ value: -3 })).toBe("minus three");
        expect(toWords({ value: 1.5 })).toBe("one point five");
        expect(toWords({ value: 21, kind: "ordinal" })).toBe("twenty-first");
        expect(toWords({ value: Number.NaN })).toBeUndefined();
    });
});

describe("toWords en-IN invalid kind", () => {
    it("returns undefined for an unknown kind", () => {
        expect(
            toWords({ value: 5, kind: "other" as "cardinal" }),
        ).toBeUndefined();
    });
});

describe("Indian toWords scales and limits", () => {
    it.each([
        {
            scenario: "a lakh",
            value: 123456,
            expected: "one lakh twenty-three thousand four hundred fifty-six",
        },
        { scenario: "a crore", value: 10_000_000, expected: "one crore" },
        {
            scenario: "the top scale",
            value: 10n ** 17n,
            expected: "one shankh",
        },
        {
            scenario: "a bigint below the limit",
            value: 10n ** 19n,
            expected: "one hundred shankh",
        },
        {
            scenario: "a bigint at the limit",
            value: 10n ** 20n,
            expected: undefined,
        },
        {
            scenario: "a number above the limit",
            value: 5e20,
            expected: undefined,
        },
    ])("spells $scenario", ({ value, expected }) => {
        expect(toWords({ value })).toBe(expected);
    });

    it("spells the ordinal of a lakh", () => {
        expect(toWords({ value: 100_000, kind: "ordinal" })).toBe("one lakhth");
    });
});

describe("toWords with Indian grouping", () => {
    it("uses crore for ten million", () => {
        expect(toWords({ value: 1_00_00_000 })).toContain("crore");
    });
});
