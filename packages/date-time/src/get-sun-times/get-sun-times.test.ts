import { describe, expect, it } from "vitest";
import { getSunTimes } from "../astronomy.js";

describe("getSunTimes", () => {
    it("puts sunrise before solar noon and sunset after it on the equator", () => {
        const times = getSunTimes({
            date: "2024-03-20T12:00:00Z",
            location: { latitude: 0, longitude: 0 },
            timeZone: "UTC",
        });
        expect(times).toBeDefined();
        if (times === undefined) {
            throw new Error("expected sun times");
        }
        expect(times.sunrise).toBeDefined();
        expect(times.sunset).toBeDefined();
        expect(times.civilDawn).toBeDefined();
        expect(times.civilDusk).toBeDefined();
        const sunrise = times.sunrise?.getTime() ?? 0;
        const sunset = times.sunset?.getTime() ?? 0;
        expect(sunrise).toBeLessThan(times.solarNoon.getTime());
        expect(sunset).toBeGreaterThan(times.solarNoon.getTime());
        expect(times.civilDawn?.getTime() ?? 0).toBeLessThan(sunrise);
        expect(
            Math.abs(sunrise - Date.parse("2024-03-20T06:04:00Z")),
        ).toBeLessThan(60_000);
        expect(
            Math.abs(
                times.solarNoon.getTime() - Date.parse("2024-03-20T12:07:27Z"),
            ),
        ).toBeLessThan(60_000);
    });

    it("omits sunrise during polar night", () => {
        const times = getSunTimes({
            date: "2024-12-21T12:00:00Z",
            location: { latitude: 80, longitude: 0 },
            timeZone: "UTC",
        });
        expect(times).toBeDefined();
        if (times === undefined) {
            throw new Error("expected sun times");
        }
        expect(times.sunrise).toBeUndefined();
        expect(times.sunset).toBeUndefined();
        expect(times.solarNoon).toBeInstanceOf(Date);
    });
});

describe("getSunTimes invalid location and date", () => {
    it.each([
        { scenario: "null", location: null as never, error: TypeError },
        {
            scenario: "a non-finite longitude",
            location: { latitude: 0, longitude: Number.NaN },
            error: TypeError,
        },
        {
            scenario: "a latitude above 90",
            location: { latitude: 91, longitude: 0 },
            error: RangeError,
        },
        {
            scenario: "a latitude below -90",
            location: { latitude: -91, longitude: 0 },
            error: RangeError,
        },
        {
            scenario: "a longitude above 180",
            location: { latitude: 0, longitude: 181 },
            error: RangeError,
        },
        {
            scenario: "a longitude below -180",
            location: { latitude: 0, longitude: -181 },
            error: RangeError,
        },
    ])("throws for $scenario", ({ location, error }) => {
        expect(() =>
            getSunTimes({
                date: "2026-06-15T00:00:00Z",
                location,
                timeZone: "UTC",
            }),
        ).toThrow(error);
    });

    it("returns undefined when the date is not usable", () => {
        expect(
            getSunTimes({
                date: "nope",
                location: { latitude: 0, longitude: 0 },
                timeZone: "UTC",
            }),
        ).toBeUndefined();
    });

    it("finds sun times before the year 2000", () => {
        const times = getSunTimes({
            date: "1990-03-20T12:00:00Z",
            location: { latitude: 0, longitude: 0 },
            timeZone: "UTC",
        });
        expect(times?.sunrise?.toISOString().slice(0, 10)).toBe("1990-03-20");
        expect(times?.sunset?.toISOString().slice(0, 10)).toBe("1990-03-20");
    });
});
