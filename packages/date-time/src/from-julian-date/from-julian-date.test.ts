import { describe, expect, it } from "vitest";
import { MILLISECONDS_PER_DAY } from "../constants/time.constant.js";
import { fromJulianDate, toJulianDate } from "../index.js";

describe("fromJulianDate", () => {
    it("converts the Unix epoch and a fractional day", () => {
        expect(fromJulianDate(2_440_587.5)?.toISOString()).toBe(
            "1970-01-01T00:00:00.000Z",
        );
        expect(fromJulianDate(2_440_589)?.toISOString()).toBe(
            "1970-01-02T12:00:00.000Z",
        );
    });

    it("converts the leap day 2024-02-29", () => {
        expect(fromJulianDate(2_460_369.5)?.toISOString()).toBe(
            "2024-02-29T00:00:00.000Z",
        );
    });

    it("round-trips 1961-04-14T03:24:52.508Z to the same millisecond", () => {
        const date = new Date("1961-04-14T03:24:52.508Z");
        expect(fromJulianDate(toJulianDate(date)!)?.toISOString()).toBe(
            "1961-04-14T03:24:52.508Z",
        );
    });

    it("round-trips year 0, year 9999, and a negative instant", () => {
        const yearZero = new Date(0);
        yearZero.setUTCFullYear(0, 0, 1);
        yearZero.setUTCHours(0, 0, 0, 0);
        const year9999 = new Date("9999-12-31T23:59:59.999Z");

        expect(fromJulianDate(toJulianDate(yearZero)!)?.getTime()).toBe(
            yearZero.getTime(),
        );
        expect(fromJulianDate(toJulianDate(year9999)!)?.getTime()).toBe(
            year9999.getTime(),
        );
        expect(fromJulianDate(toJulianDate(-1_500)!)?.getTime()).toBe(-1_500);
    });

    it("rounds a Julian Date to the nearest millisecond", () => {
        // An exact 0.5 ms offset cannot be stored next to 2440587.5, so
        // these offsets stay clearly below or above the midpoint.
        expect(
            fromJulianDate(2_440_587.5 + 0.4 / MILLISECONDS_PER_DAY)?.getTime(),
        ).toBe(0);
        expect(
            fromJulianDate(2_440_587.5 + 0.6 / MILLISECONDS_PER_DAY)?.getTime(),
        ).toBe(1);
        expect(
            fromJulianDate(2_440_587.5 - 0.6 / MILLISECONDS_PER_DAY)?.getTime(),
        ).toBe(-1);
    });

    it("round-trips a date where a direct millisecond product lands on a 0.5 tie", () => {
        const date = new Date("+087156-10-31T08:11:15.276Z");
        expect(fromJulianDate(toJulianDate(date)!)?.getTime()).toBe(
            date.getTime(),
        );
    });

    it("returns undefined when the value is not usable", () => {
        expect(fromJulianDate("1" as never)).toBeUndefined();
        expect(fromJulianDate(Number.NaN)).toBeUndefined();
        expect(fromJulianDate(1e20)).toBeUndefined();
    });
});
