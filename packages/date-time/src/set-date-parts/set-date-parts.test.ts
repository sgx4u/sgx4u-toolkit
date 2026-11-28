import { describe, expect, it } from "vitest";
import { setDateParts } from "../index.js";

const baseDate = "2026-03-15T10:20:30.400Z";

describe("setDateParts", () => {
    it("replaces one field and constrains an impossible day", () => {
        expect(
            setDateParts({
                date: "2026-01-15T00:00:00Z",
                parts: { day: 31 },
                timeZone: "UTC",
            })?.toISOString(),
        ).toBe("2026-01-31T00:00:00.000Z");
        expect(
            setDateParts({
                date: "2026-01-31T00:00:00Z",
                parts: { month: 2 },
                timeZone: "UTC",
            })?.toISOString(),
        ).toBe("2026-02-28T00:00:00.000Z");
        expect(() =>
            setDateParts({
                date: "2026-01-31T00:00:00Z",
                parts: { month: 2 },
                timeZone: "UTC",
                overflow: "reject",
            }),
        ).toThrow(RangeError);
    });

    it.each([
        {
            scenario: "the year",
            parts: { year: 2030 },
            expected: "2030-03-15T10:20:30.400Z",
        },
        {
            scenario: "the month",
            parts: { month: 11 },
            expected: "2026-11-15T10:20:30.400Z",
        },
        {
            scenario: "the day",
            parts: { day: 1 },
            expected: "2026-03-01T10:20:30.400Z",
        },
        {
            scenario: "the hour",
            parts: { hour: 0 },
            expected: "2026-03-15T00:20:30.400Z",
        },
        {
            scenario: "the minute",
            parts: { minute: 59 },
            expected: "2026-03-15T10:59:30.400Z",
        },
        {
            scenario: "the second",
            parts: { second: 0 },
            expected: "2026-03-15T10:20:00.400Z",
        },
        {
            scenario: "the millisecond",
            parts: { millisecond: 999 },
            expected: "2026-03-15T10:20:30.999Z",
        },
        {
            scenario: "several fields at once",
            parts: { year: 2027, month: 12, day: 31, hour: 23, minute: 59 },
            expected: "2027-12-31T23:59:30.400Z",
        },
        {
            scenario: "nothing when parts is empty",
            parts: {},
            expected: baseDate,
        },
        {
            scenario: "a leap day in a leap year",
            parts: { year: 2028, month: 2, day: 29 },
            expected: "2028-02-29T10:20:30.400Z",
        },
        {
            scenario: "a leap day moved to a non-leap year, constrained",
            parts: { year: 2027, month: 2, day: 29 },
            expected: "2027-02-28T10:20:30.400Z",
        },
    ])("replaces $scenario", ({ parts, expected }) => {
        expect(
            setDateParts({
                date: baseDate,
                parts,
                timeZone: "UTC",
            })?.toISOString(),
        ).toBe(expected);
    });

    it.each([
        { scenario: "a year that is not an integer", parts: { year: 2026.5 } },
        { scenario: "month 0", parts: { month: 0 } },
        { scenario: "month 13", parts: { month: 13 } },
        { scenario: "a fractional month", parts: { month: 1.5 } },
        { scenario: "day 0", parts: { day: 0 } },
        { scenario: "day 32", parts: { day: 32 } },
        { scenario: "hour 24", parts: { hour: 24 } },
        { scenario: "a negative hour", parts: { hour: -1 } },
        { scenario: "minute 60", parts: { minute: 60 } },
        { scenario: "second 60", parts: { second: 60 } },
        { scenario: "millisecond 1000", parts: { millisecond: 1000 } },
        { scenario: "a negative millisecond", parts: { millisecond: -1 } },
        { scenario: "NaN", parts: { day: Number.NaN } },
        {
            scenario: "a string field",
            parts: { day: "5" as unknown as number },
        },
    ])("returns undefined for $scenario", ({ parts }) => {
        expect(
            setDateParts({ date: baseDate, parts, timeZone: "UTC" }),
        ).toBeUndefined();
    });

    it("accepts the first and last value of every range", () => {
        expect(
            setDateParts({
                date: baseDate,
                parts: {
                    month: 1,
                    day: 1,
                    hour: 0,
                    minute: 0,
                    second: 0,
                    millisecond: 0,
                },
                timeZone: "UTC",
            })?.toISOString(),
        ).toBe("2026-01-01T00:00:00.000Z");
        expect(
            setDateParts({
                date: baseDate,
                parts: {
                    month: 12,
                    day: 31,
                    hour: 23,
                    minute: 59,
                    second: 59,
                    millisecond: 999,
                },
                timeZone: "UTC",
            })?.toISOString(),
        ).toBe("2026-12-31T23:59:59.999Z");
    });

    it("returns undefined for an unusable date", () => {
        expect(
            setDateParts({
                date: "not a date",
                parts: { day: 1 },
                timeZone: "UTC",
            }),
        ).toBeUndefined();
        expect(
            setDateParts({
                date: new Date(Number.NaN),
                parts: { day: 1 },
                timeZone: "UTC",
            }),
        ).toBeUndefined();
    });

    it.each([
        { scenario: "null", parts: null },
        { scenario: "an array", parts: [] },
        { scenario: "a string", parts: "day" },
        { scenario: "a number", parts: 5 },
    ])("throws a TypeError when parts is $scenario", ({ parts }) => {
        expect(() =>
            setDateParts({
                date: baseDate,
                parts: parts as unknown as { day: number },
                timeZone: "UTC",
            }),
        ).toThrow(TypeError);
    });

    it("throws a RangeError for an unknown overflow or time zone", () => {
        expect(() =>
            setDateParts({
                date: baseDate,
                parts: { day: 1 },
                timeZone: "UTC",
                overflow: "wrap" as never,
            }),
        ).toThrow(RangeError);
        expect(() =>
            setDateParts({
                date: baseDate,
                parts: { day: 1 },
                timeZone: "Not/AZone",
            }),
        ).toThrow(RangeError);
    });

    it("sets fields on the wall clock of the time zone, not on UTC", () => {
        expect(
            setDateParts({
                date: "2026-03-15T23:30:00Z",
                parts: { hour: 9 },
                timeZone: "Asia/Kolkata",
            })?.toISOString(),
        ).toBe("2026-03-16T03:30:00.000Z");
        expect(
            setDateParts({
                date: "2026-07-01T12:00:00Z",
                parts: { hour: 9, minute: 0 },
                timeZone: "America/New_York",
            })?.toISOString(),
        ).toBe("2026-07-01T13:00:00.000Z");
    });

    it("resolves a time that does not exist during a spring-forward gap", () => {
        const gap = {
            date: "2026-03-08T12:00:00Z",
            parts: { hour: 2, minute: 30 },
            timeZone: "America/New_York",
        };

        expect(
            setDateParts({ ...gap, disambiguation: "later" })?.toISOString(),
        ).toBe("2026-03-08T07:30:00.000Z");
        expect(
            setDateParts({ ...gap, disambiguation: "earlier" })?.toISOString(),
        ).toBe("2026-03-08T06:30:00.000Z");
        expect(() =>
            setDateParts({ ...gap, disambiguation: "reject" }),
        ).toThrow(RangeError);
    });

    it("picks the requested instant for a repeated fall-back hour", () => {
        const repeated = {
            date: "2026-11-01T12:00:00Z",
            parts: { hour: 1, minute: 30 },
            timeZone: "America/New_York",
        };

        expect(
            setDateParts({
                ...repeated,
                disambiguation: "earlier",
            })?.toISOString(),
        ).toBe("2026-11-01T05:30:00.000Z");
        expect(
            setDateParts({
                ...repeated,
                disambiguation: "later",
            })?.toISOString(),
        ).toBe("2026-11-01T06:30:00.000Z");
    });

    it("does not change a Date that is passed in and returns a new instance", () => {
        const source = new Date(baseDate);
        const result = setDateParts({
            date: source,
            parts: { day: 1 },
            timeZone: "UTC",
        });

        expect(source.toISOString()).toBe(baseDate);
        expect(result).not.toBe(source);
    });
});
