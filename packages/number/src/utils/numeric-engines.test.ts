import { describe, expect, it } from "vitest";
import {
    addDecimal,
    divideDecimal,
    multiplyDecimal,
    subtractDecimal,
} from "./decimal-arithmetic.util.js";
import { sumExact } from "./exact-sum.util.js";
import { roundDecimal } from "./round-decimal.util.js";

describe("numeric engines", () => {
    it("rounds ties and negative precision", () => {
        expect(
            roundDecimal({ value: 1.5, precision: 0, mode: "halfExpand" }),
        ).toBe(2);
        expect(
            roundDecimal({ value: 2.5, precision: 0, mode: "halfEven" }),
        ).toBe(2);
        expect(
            roundDecimal({ value: 1.5, precision: 0, mode: "halfEven" }),
        ).toBe(2);
        expect(
            roundDecimal({ value: -1.5, precision: 0, mode: "halfExpand" }),
        ).toBe(-2);
        expect(
            roundDecimal({ value: -1.5, precision: 0, mode: "halfTrunc" }),
        ).toBe(-1);
        expect(
            roundDecimal({ value: -1.5, precision: 0, mode: "halfCeil" }),
        ).toBe(-1);
        expect(
            roundDecimal({ value: -1.5, precision: 0, mode: "halfFloor" }),
        ).toBe(-2);
        expect(roundDecimal({ value: -1.2, precision: 0, mode: "floor" })).toBe(
            -2,
        );
        expect(roundDecimal({ value: -1.2, precision: 0, mode: "ceil" })).toBe(
            -1,
        );
        expect(roundDecimal({ value: 1.2, precision: 0, mode: "expand" })).toBe(
            2,
        );
        expect(roundDecimal({ value: 1.2, precision: 0, mode: "trunc" })).toBe(
            1,
        );
        expect(
            roundDecimal({ value: 1234, precision: -2, mode: "halfExpand" }),
        ).toBe(1200);
        expect(
            roundDecimal({ value: 1.25, precision: 1, mode: "halfEven" }),
        ).toBe(1.2);
        expect(
            Object.is(
                roundDecimal({ value: -0.2, precision: 0, mode: "trunc" }),
                -0,
            ),
        ).toBe(true);
        expect(
            roundDecimal({
                value: Number.NaN,
                precision: 0,
                mode: "halfExpand",
            }),
        ).toBeUndefined();
    });

    it("adds decimal values", () => {
        expect(addDecimal({ first: 0.1, second: 0.2 })).toBe(0.3);
        expect(subtractDecimal({ first: 0.3, second: 0.1 })).toBe(0.2);
        expect(multiplyDecimal({ first: 0.1, second: 0.2 })).toBe(0.02);
        expect(divideDecimal({ first: 1, second: 2 })).toBe(0.5);
        expect(divideDecimal({ first: 1, second: 0 })).toBeUndefined();
        expect(divideDecimal({ first: 1, second: -0 })).toBeUndefined();
    });

    it("sums exact double values", () => {
        expect(sumExact([])).toBe(0);
        expect(Object.is(sumExact([-0]), -0)).toBe(true);
        expect(sumExact([1e20, 0.1, -1e20])).toBe(0.1);
        expect(sumExact([0.1, 0.2])).toBe(0.1 + 0.2);
        expect(sumExact([1, -1])).toBe(0);
        expect(sumExact([Number.NaN])).toBeUndefined();
    });
});
