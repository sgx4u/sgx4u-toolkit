import { describe, expect, it } from "vitest";
import { getPreviousWeekday } from "../index.js";

describe("getPreviousWeekday", () => {
    it("returns the start of the previous weekday", () => {
        expect(
            getPreviousWeekday({
                date: "2026-11-26T15:00:00Z",
                weekday: 1,
                timeZone: "UTC",
            })?.toISOString(),
        ).toBe("2026-11-23T00:00:00.000Z");
    });

    it("returns the same calendar day when that day is already the weekday and includeCurrentDay is true", () => {
        expect(
            getPreviousWeekday({
                date: "2026-11-23T15:00:00Z",
                weekday: 1,
                timeZone: "UTC",
                includeCurrentDay: true,
            })?.toISOString(),
        ).toBe("2026-11-23T00:00:00.000Z");
    });

    it("goes back a full week when the date is already that weekday", () => {
        expect(
            getPreviousWeekday({
                date: "2026-11-23T15:00:00Z",
                weekday: 1,
                timeZone: "UTC",
            })?.toISOString(),
        ).toBe("2026-11-16T00:00:00.000Z");
    });

    it("returns the start of the day in the requested zone", () => {
        expect(
            getPreviousWeekday({
                date: "2026-11-26T00:00:00+05:30",
                weekday: 1,
                timeZone: "Asia/Kolkata",
            })?.toISOString(),
        ).toBe("2026-11-22T18:30:00.000Z");
    });

    it("returns undefined when the date is not usable", () => {
        expect(
            getPreviousWeekday({
                date: "nope",
                weekday: 1,
                timeZone: "UTC",
            }),
        ).toBeUndefined();
    });

    it("throws a RangeError when weekday is outside 1 through 7", () => {
        expect(() =>
            getPreviousWeekday({
                date: "2026-11-26T15:00:00Z",
                weekday: 0 as 1,
                timeZone: "UTC",
            }),
        ).toThrow(RangeError);
        expect(() =>
            getPreviousWeekday({
                date: "2026-11-26T15:00:00Z",
                weekday: 8 as 1,
                timeZone: "UTC",
            }),
        ).toThrow(RangeError);
    });

    it("throws a RangeError when the time zone is invalid", () => {
        expect(() =>
            getPreviousWeekday({
                date: "2026-11-26T15:00:00Z",
                weekday: 1,
                timeZone: "Mars/Base",
            }),
        ).toThrow(RangeError);
    });
});
