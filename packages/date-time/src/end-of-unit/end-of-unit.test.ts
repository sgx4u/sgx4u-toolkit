import { describe, expect, it } from "vitest";
import { endOfUnit } from "../index.js";

describe("endOfUnit", () => {
    it("is the millisecond before the next unit", () => {
        expect(
            endOfUnit({
                date: "2026-11-26T15:45:00Z",
                unit: "day",
                timeZone: "UTC",
            })?.toISOString(),
        ).toBe("2026-11-26T23:59:59.999Z");
        expect(
            endOfUnit({
                date: "2026-11-26T15:45:00Z",
                unit: "year",
                timeZone: "UTC",
            })?.toISOString(),
        ).toBe("2026-12-31T23:59:59.999Z");
    });
});

describe("endOfUnit invalid date", () => {
    it("returns undefined when the date is not usable", () => {
        expect(
            endOfUnit({ date: "nope", unit: "day", timeZone: "UTC" }),
        ).toBeUndefined();
    });
});

describe("endOfUnit units without a clock length", () => {
    it.each([
        {
            scenario: "a millisecond",
            unit: "millisecond",
            expected: "2024-05-10T12:00:00.123Z",
        },
        {
            scenario: "a month",
            unit: "month",
            expected: "2024-05-31T23:59:59.999Z",
        },
        {
            scenario: "a quarter",
            unit: "quarter",
            expected: "2024-06-30T23:59:59.999Z",
        },
        {
            scenario: "a year",
            unit: "year",
            expected: "2024-12-31T23:59:59.999Z",
        },
        {
            scenario: "a decade",
            unit: "decade",
            expected: "2029-12-31T23:59:59.999Z",
        },
        {
            scenario: "a week",
            unit: "week",
            expected: "2024-05-12T23:59:59.999Z",
        },
        {
            scenario: "a minute",
            unit: "minute",
            expected: "2024-05-10T12:00:59.999Z",
        },
    ] as const)("finds the end of $scenario", ({ unit, expected }) => {
        expect(
            endOfUnit({
                date: "2024-05-10T12:00:00.123Z",
                unit,
                timeZone: "UTC",
            })?.toISOString(),
        ).toBe(expected);
    });
});
