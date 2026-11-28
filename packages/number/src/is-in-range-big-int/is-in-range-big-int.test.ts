import { describe, expect, it } from "vitest";
import { isInRangeBigInt } from "../index.js";

describe("isInRangeBigInt", () => {
    it("covers the documented behavior", () => {
        expect(isInRangeBigInt({ value: 1n, start: 0n, end: 2n })).toBe(true);
        expect(isInRangeBigInt({ value: 2n, start: 0n, end: 2n })).toBe(false);
        expect(
            isInRangeBigInt({
                value: 2n,
                start: 0n,
                end: 2n,
                includeEnd: true,
            }),
        ).toBe(true);
    });
});

describe("isInRangeBigInt end inclusion", () => {
    it.each([
        {
            scenario: "includes the end when asked",
            includeEnd: true,
            expected: true,
        },
        {
            scenario: "excludes the end by default",
            includeEnd: undefined,
            expected: false,
        },
        {
            scenario: "excludes the end when told to",
            includeEnd: false,
            expected: false,
        },
    ])("$scenario", ({ includeEnd, expected }) => {
        expect(
            isInRangeBigInt({
                value: 10n,
                start: 0n,
                end: 10n,
                ...(includeEnd === undefined ? {} : { includeEnd }),
            }),
        ).toBe(expected);
    });

    it("excludes the start when asked and includes it by default", () => {
        expect(isInRangeBigInt({ value: 0n, start: 0n, end: 10n })).toBe(true);
        expect(
            isInRangeBigInt({
                value: 0n,
                start: 0n,
                end: 10n,
                includeStart: false,
            }),
        ).toBe(false);
    });
});
