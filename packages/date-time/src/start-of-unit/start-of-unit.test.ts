import { describe, expect, it } from "vitest";
import { startOfUnit } from "../index.js";

describe("startOfUnit", () => {
    it("aligns to the unit and moves a skipped midnight forward", () => {
        expect(
            startOfUnit({
                date: "2026-11-26T15:45:00Z",
                unit: "day",
                ...{
                    timeZone: "UTC",
                },
            })?.toISOString(),
        ).toBe("2026-11-26T00:00:00.000Z");
        expect(
            startOfUnit({
                date: "2024-09-08T12:00:00Z",
                unit: "day",
                ...{
                    timeZone: "America/Santiago",
                },
            })?.toISOString(),
        ).toBe("2024-09-08T04:00:00.000Z");
        expect(
            startOfUnit({
                date: "2026-11-26T00:00:00Z",
                unit: "decade",
                ...{
                    timeZone: "UTC",
                },
            })?.toISOString(),
        ).toBe("2020-01-01T00:00:00.000Z");
    });
});

describe("startOfUnit invalid date", () => {
    it("returns undefined when the date is not usable", () => {
        expect(
            startOfUnit({ date: "nope", unit: "day", timeZone: "UTC" }),
        ).toBeUndefined();
    });
});

describe("startOfUnit quarters, decades, and repeated midnights", () => {
    it.each([
        {
            scenario: "a quarter",
            date: "2024-05-10T12:00:00Z",
            unit: "quarter",
            expected: "2024-04-01T00:00:00.000Z",
        },
        {
            scenario: "a year",
            date: "2024-05-10T12:00:00Z",
            unit: "year",
            expected: "2024-01-01T00:00:00.000Z",
        },
        {
            scenario: "a decade",
            date: "2024-05-10T12:00:00Z",
            unit: "decade",
            expected: "2020-01-01T00:00:00.000Z",
        },
        {
            scenario: "a month",
            date: "2024-05-10T12:00:00Z",
            unit: "month",
            expected: "2024-05-01T00:00:00.000Z",
        },
        {
            scenario: "a week",
            date: "2024-05-10T12:00:00Z",
            unit: "week",
            expected: "2024-05-06T00:00:00.000Z",
        },
    ] as const)("finds the start of $scenario", ({ date, unit, expected }) => {
        expect(
            startOfUnit({ date, unit, timeZone: "UTC" })?.toISOString(),
        ).toBe(expected);
    });

    it.each([
        {
            scenario: "the first pass through the repeated midnight",
            date: "2024-11-03T04:30:00Z",
            expected: "2024-11-03T04:00:00.000Z",
        },
        {
            scenario: "the second pass through the repeated midnight",
            date: "2024-11-03T05:30:00Z",
            expected: "2024-11-03T05:00:00.000Z",
        },
        {
            scenario: "later that day",
            date: "2024-11-03T15:00:00Z",
            expected: "2024-11-03T05:00:00.000Z",
        },
    ])("finds the start of the day in $scenario", ({ date, expected }) => {
        expect(
            startOfUnit({
                date,
                unit: "day",
                timeZone: "America/Havana",
            })?.toISOString(),
        ).toBe(expected);
    });
});
