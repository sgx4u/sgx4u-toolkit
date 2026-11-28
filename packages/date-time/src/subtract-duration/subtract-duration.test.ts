import { describe, expect, it } from "vitest";
import { subtractDuration } from "../index.js";

describe("subtractDuration", () => {
    it.each([
        {
            scenario: "days",
            date: "2026-03-10T12:00:00Z",
            duration: { days: 10 },
            expected: "2026-02-28T12:00:00.000Z",
        },
        {
            scenario: "hours across midnight",
            date: "2026-03-10T01:00:00Z",
            duration: { hours: 2 },
            expected: "2026-03-09T23:00:00.000Z",
        },
        {
            scenario: "a month, constraining the day to the shorter month",
            date: "2026-03-31T00:00:00Z",
            duration: { months: 1 },
            expected: "2026-02-28T00:00:00.000Z",
        },
        {
            scenario: "a year, a day and an hour together",
            date: "2026-01-01T00:00:00Z",
            duration: { years: 1, days: 1, hours: 1 },
            expected: "2024-12-30T23:00:00.000Z",
        },
        {
            scenario: "a year from a leap day, constraining to February 28",
            date: "2028-02-29T00:00:00Z",
            duration: { years: 1 },
            expected: "2027-02-28T00:00:00.000Z",
        },
        {
            scenario: "weeks",
            date: "2026-01-15T00:00:00Z",
            duration: { weeks: 2 },
            expected: "2026-01-01T00:00:00.000Z",
        },
        {
            scenario: "milliseconds",
            date: "2026-01-01T00:00:00.500Z",
            duration: { milliseconds: 501 },
            expected: "2025-12-31T23:59:59.999Z",
        },
        {
            scenario: "a zero duration",
            date: "2026-01-01T00:00:00Z",
            duration: {},
            expected: "2026-01-01T00:00:00.000Z",
        },
        {
            scenario: "a negative duration, which adds",
            date: "2026-01-01T00:00:00Z",
            duration: { days: -1 },
            expected: "2026-01-02T00:00:00.000Z",
        },
    ])("subtracts $scenario", ({ date, duration, expected }) => {
        expect(
            subtractDuration({
                date,
                duration,
                timeZone: "UTC",
            })?.toISOString(),
        ).toBe(expected);
    });

    it("rejects a day that does not exist in the target month when overflow is reject", () => {
        expect(() =>
            subtractDuration({
                date: "2026-03-31T00:00:00Z",
                duration: { months: 1 },
                timeZone: "UTC",
                overflow: "reject",
            }),
        ).toThrow(RangeError);
    });

    it("subtracts calendar days on the wall clock across a daylight saving change", () => {
        expect(
            subtractDuration({
                date: "2026-03-09T12:00:00Z",
                duration: { days: 1 },
                timeZone: "America/New_York",
            })?.toISOString(),
        ).toBe("2026-03-08T12:00:00.000Z");
    });

    it("returns undefined for an unusable date or duration", () => {
        expect(
            subtractDuration({ date: "nope", duration: { days: 1 } }),
        ).toBeUndefined();
        expect(
            subtractDuration({
                date: "2026-01-01T00:00:00Z",
                duration: { days: 1, extra: 1 } as never,
            }),
        ).toBeUndefined();
    });

    it("throws a RangeError for an unknown overflow and does not change a Date input", () => {
        const source = new Date("2026-01-01T00:00:00Z");

        expect(() =>
            subtractDuration({
                date: source,
                duration: { days: 1 },
                overflow: "wrap" as never,
            }),
        ).toThrow(RangeError);
        expect(source.toISOString()).toBe("2026-01-01T00:00:00.000Z");
    });
});
