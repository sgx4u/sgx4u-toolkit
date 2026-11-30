import { describe, expect, it } from "vitest";
import { createAstronomy } from "../astronomy.js";

describe("createAstronomy", () => {
    const astronomy = createAstronomy({ timeZone: "UTC" });

    it("returns a named moon phase", () => {
        expect(
            astronomy.getMoonPhase("2026-06-15T00:00:00Z")?.name,
        ).toBeTruthy();
    });

    it("returns a sunrise date at the equator using the bound zone", () => {
        const times = astronomy.getSunTimes({
            date: "2024-03-20",
            location: { latitude: 0, longitude: 0 },
        });
        expect(times?.sunrise).toBeInstanceOf(Date);
        expect(times?.sunset).toBeInstanceOf(Date);
        expect(times?.solarNoon).toBeInstanceOf(Date);
    });

    it("returns undefined when the date is not usable", () => {
        expect(
            astronomy.getSunTimes({
                date: "nope",
                location: { latitude: 0, longitude: 0 },
            }),
        ).toBeUndefined();
        expect(astronomy.getMoonPhase("nope")).toBeUndefined();
    });

    it("throws a RangeError for an invalid time zone", () => {
        expect(() => createAstronomy({ timeZone: "Not/AZone" })).toThrow(
            RangeError,
        );
    });
});
