import { describe, expect, it } from "vitest";
import { getNextWeekday } from "../index.js";

describe("getNextWeekday", () => {
    it("returns the start of the next weekday and can include today", () => {
        expect(
            getNextWeekday({
                date: "2026-11-26T15:00:00Z",
                weekday: 1,
                timeZone: "UTC",
            })?.toISOString(),
        ).toBe("2026-11-30T00:00:00.000Z");
        expect(
            getNextWeekday({
                date: "2026-11-26T15:00:00Z",
                weekday: 4,
                timeZone: "UTC",
                includeCurrentDay: true,
            })?.toISOString(),
        ).toBe("2026-11-26T00:00:00.000Z");
    });

    it("goes forward a full week when the date is already that weekday", () => {
        expect(
            getNextWeekday({
                date: "2026-11-26T15:00:00Z",
                weekday: 4,
                timeZone: "UTC",
            })?.toISOString(),
        ).toBe("2026-12-03T00:00:00.000Z");
    });

    it("returns the start of the day in the requested zone, including across a spring-forward Sunday", () => {
        expect(
            getNextWeekday({
                date: "2026-03-06T15:00:00Z",
                weekday: 7,
                timeZone: "America/New_York",
            })?.toISOString(),
        ).toBe("2026-03-08T05:00:00.000Z");
    });
});

describe("getNextWeekday invalid input", () => {
    it("returns undefined when the date is not usable", () => {
        expect(
            getNextWeekday({ date: "nope", weekday: 1, timeZone: "UTC" }),
        ).toBeUndefined();
    });

    it("throws a RangeError when weekday is outside 1 through 7", () => {
        expect(() =>
            getNextWeekday({
                date: "2026-11-26T15:00:00Z",
                weekday: 0 as 1,
                timeZone: "UTC",
            }),
        ).toThrow(RangeError);
    });

    it("throws a RangeError when the time zone is invalid", () => {
        expect(() =>
            getNextWeekday({
                date: "2026-11-26T15:00:00Z",
                weekday: 1,
                timeZone: "Mars/Base",
            }),
        ).toThrow(RangeError);
    });
});
