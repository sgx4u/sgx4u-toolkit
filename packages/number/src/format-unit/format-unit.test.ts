import { describe, expect, it } from "vitest";
import { formatUnit } from "../index.js";

describe("formatUnit", () => {
    it("covers the documented behavior", () => {
        expect(
            formatUnit({ value: 3, unit: "kilometer", locale: "en-US" }),
        ).toBe(
            new Intl.NumberFormat("en-US", {
                style: "unit",
                unit: "kilometer",
                unitDisplay: "short",
            }).format(3),
        );
        expect(() => formatUnit({ value: 1, unit: "furlong" })).toThrow(
            RangeError,
        );
        expect(
            formatUnit({ value: Number.NaN, unit: "meter" }),
        ).toBeUndefined();
    });
});

describe("formatUnit without a unit", () => {
    it("throws a RangeError when the unit is missing at runtime", () => {
        expect(() =>
            formatUnit({ value: 1, unit: undefined as never }),
        ).toThrow(RangeError);
    });
});
