import { describe, expect, it } from "vitest";
import { createAstronomy } from "./create-astronomy.js";

describe("createAstronomy", () => {
    const astronomy = createAstronomy({ timeZone: "UTC" });

    it("returns a named moon phase", () => {
        expect(
            astronomy.getMoonPhase("2026-06-15T00:00:00Z")?.name,
        ).toBeTruthy();
    });

    it("returns a sunrise date at the equator", () => {
        expect(
            astronomy.getSunTimes({
                date: "2024-03-20",
                location: { latitude: 0, longitude: 0 },
            })?.sunrise,
        ).toBeInstanceOf(Date);
    });
});
