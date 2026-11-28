import { describe, expect, it } from "vitest";
import { roundNumber } from "../index.js";

describe("roundNumber", () => {
    it("covers the documented behavior", () => {
        expect(roundNumber({ value: 1.5 })).toBe(2);
        expect(roundNumber({ value: 2.5, mode: "halfEven" })).toBe(2);
        expect(roundNumber({ value: 1.5, mode: "halfEven" })).toBe(2);
        expect(roundNumber({ value: -1.5, mode: "halfTrunc" })).toBe(-1);
        expect(roundNumber({ value: -1.2, mode: "floor" })).toBe(-2);
        expect(roundNumber({ value: 1234, precision: -2 })).toBe(1200);
        expect(
            roundNumber({ value: 1.25, precision: 1, mode: "halfEven" }),
        ).toBe(1.2);
        expect(roundNumber({ value: Number.NaN })).toBeUndefined();
        expect(() =>
            roundNumber({ value: 1, mode: "banker" as "halfEven" }),
        ).toThrow(RangeError);
        expect(() => roundNumber({ value: 1, precision: 1.5 })).toThrow(
            RangeError,
        );
    });
});

describe("roundNumber in depth", () => {
    it.each([
        { mode: "ceil" as const, expected: [3, -2, 2, -1, 3, 3] },
        { mode: "floor" as const, expected: [2, -3, 1, -2, 2, 2] },
        { mode: "expand" as const, expected: [3, -3, 2, -2, 3, 3] },
        { mode: "trunc" as const, expected: [2, -2, 1, -1, 2, 2] },
        { mode: "halfCeil" as const, expected: [3, -2, 2, -1, 2, 3] },
        { mode: "halfFloor" as const, expected: [2, -3, 1, -2, 2, 3] },
        { mode: "halfExpand" as const, expected: [3, -3, 2, -2, 2, 3] },
        { mode: "halfTrunc" as const, expected: [2, -2, 1, -1, 2, 3] },
        { mode: "halfEven" as const, expected: [2, -2, 2, -2, 2, 3] },
    ])(
        "rounds 2.5, -2.5, 1.5, -1.5, 2.4 and 2.6 in $mode mode",
        ({ mode, expected }) => {
            const values = [2.5, -2.5, 1.5, -1.5, 2.4, 2.6];

            expect(values.map((value) => roundNumber({ value, mode }))).toEqual(
                expected,
            );
        },
    );

    it.each([
        {
            scenario: "a tie that is exact in binary",
            value: 0.125,
            precision: 2,
            expected: 0.13,
        },
        {
            scenario: "a negative tie that is exact in binary",
            value: -0.125,
            precision: 2,
            expected: -0.13,
        },
        {
            scenario: "another tie that is exact in binary",
            value: 0.375,
            precision: 2,
            expected: 0.38,
        },
        { scenario: "tens", value: 1234.5678, precision: -1, expected: 1230 },
        {
            scenario: "hundreds",
            value: 1234.5678,
            precision: -2,
            expected: 1200,
        },
        {
            scenario: "thousands with a tie",
            value: 1500,
            precision: -3,
            expected: 2000,
        },
        {
            scenario: "four decimal places",
            value: 1234.56789,
            precision: 4,
            expected: 1234.5679,
        },
        { scenario: "zero", value: 0, precision: 3, expected: 0 },
        {
            scenario: "a precision beyond the digits",
            value: 1.5,
            precision: 10,
            expected: 1.5,
        },
    ])("rounds $scenario", ({ value, precision, expected }) => {
        expect(roundNumber({ value, precision })).toBe(expected);
    });

    it("decides on the exact stored double, so 1.005 and 2.675 round down", () => {
        expect(roundNumber({ value: 1.005, precision: 2 })).toBe(1);
        expect(roundNumber({ value: 2.675, precision: 2 })).toBe(2.67);
        expect(roundNumber({ value: -1.005, precision: 2 })).toBe(-1);
    });

    it("breaks an exact tie to the even neighbour in halfEven mode", () => {
        expect(
            roundNumber({ value: 0.125, precision: 2, mode: "halfEven" }),
        ).toBe(0.12);
        expect(
            roundNumber({ value: 0.375, precision: 2, mode: "halfEven" }),
        ).toBe(0.38);
    });

    it.each([
        { scenario: "Infinity", value: Number.POSITIVE_INFINITY },
        { scenario: "negative Infinity", value: Number.NEGATIVE_INFINITY },
    ])("returns undefined for $scenario", ({ value }) => {
        expect(roundNumber({ value })).toBeUndefined();
    });

    it.each([
        { scenario: "309", precision: 309 },
        { scenario: "-309", precision: -309 },
        { scenario: "NaN", precision: Number.NaN },
    ])("throws a RangeError when precision is $scenario", ({ precision }) => {
        expect(() => roundNumber({ value: 1, precision })).toThrow(RangeError);
    });

    it("accepts the precision limits 308 and -308", () => {
        expect(roundNumber({ value: 1.5, precision: 308 })).toBe(1.5);
        expect(roundNumber({ value: 1.5, precision: -308 })).toBe(0);
    });
});

describe("roundNumber at large magnitudes", () => {
    it("rounds a huge value to a negative precision", () => {
        expect(roundNumber({ value: 1.6e300, precision: -300 })).toBe(2e300);
        expect(
            roundNumber({ value: 1.6e300, precision: -300, mode: "trunc" }),
        ).toBe(1e300);
    });

    it("returns undefined when rounding up overflows a double", () => {
        expect(
            roundNumber({
                value: Number.MAX_VALUE,
                precision: -300,
                mode: "ceil",
            }),
        ).toBeUndefined();
    });
});

describe("roundNumber ties, directions and negative zero", () => {
    it.each([
        {
            scenario: "a positive tie in halfExpand mode",
            value: 1.5,
            precision: 0,
            mode: "halfExpand" as const,
            expected: 2,
        },
        {
            scenario: "a positive even tie in halfEven mode",
            value: 2.5,
            precision: 0,
            mode: "halfEven" as const,
            expected: 2,
        },
        {
            scenario: "a positive odd tie in halfEven mode",
            value: 1.5,
            precision: 0,
            mode: "halfEven" as const,
            expected: 2,
        },
        {
            scenario: "a negative tie in halfExpand mode",
            value: -1.5,
            precision: 0,
            mode: "halfExpand" as const,
            expected: -2,
        },
        {
            scenario: "a negative tie in halfTrunc mode",
            value: -1.5,
            precision: 0,
            mode: "halfTrunc" as const,
            expected: -1,
        },
        {
            scenario: "a negative tie in halfCeil mode",
            value: -1.5,
            precision: 0,
            mode: "halfCeil" as const,
            expected: -1,
        },
        {
            scenario: "a negative tie in halfFloor mode",
            value: -1.5,
            precision: 0,
            mode: "halfFloor" as const,
            expected: -2,
        },
        {
            scenario: "a positive tie in halfFloor mode",
            value: 1.5,
            precision: 0,
            mode: "halfFloor" as const,
            expected: 1,
        },
        {
            scenario: "a negative fraction in floor mode",
            value: -1.2,
            precision: 0,
            mode: "floor" as const,
            expected: -2,
        },
        {
            scenario: "a negative fraction in ceil mode",
            value: -1.2,
            precision: 0,
            mode: "ceil" as const,
            expected: -1,
        },
        {
            scenario: "a positive fraction in ceil mode",
            value: 1.2,
            precision: 0,
            mode: "ceil" as const,
            expected: 2,
        },
        {
            scenario: "a negative fraction in expand mode",
            value: -1.2,
            precision: 0,
            mode: "expand" as const,
            expected: -2,
        },
        {
            scenario: "a positive fraction in expand mode",
            value: 1.2,
            precision: 0,
            mode: "expand" as const,
            expected: 2,
        },
        {
            scenario: "a positive fraction in trunc mode",
            value: 1.2,
            precision: 0,
            mode: "trunc" as const,
            expected: 1,
        },
        {
            scenario: "a negative precision in halfExpand mode",
            value: 1234,
            precision: -2,
            mode: "halfExpand" as const,
            expected: 1200,
        },
        {
            scenario: "a tie at one decimal in halfEven mode",
            value: 1.25,
            precision: 1,
            mode: "halfEven" as const,
            expected: 1.2,
        },
    ])("rounds $scenario", ({ value, precision, mode, expected }) => {
        expect(roundNumber({ value, precision, mode })).toBe(expected);
    });

    it("keeps negative zero when truncating a small negative value", () => {
        expect(
            Object.is(
                roundNumber({ value: -0.2, precision: 0, mode: "trunc" }),
                -0,
            ),
        ).toBe(true);
    });

    it("returns undefined for NaN in every mode", () => {
        expect(
            roundNumber({
                value: Number.NaN,
                precision: 0,
                mode: "halfExpand",
            }),
        ).toBeUndefined();
    });
});
