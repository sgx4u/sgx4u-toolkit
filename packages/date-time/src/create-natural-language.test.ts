import { describe, expect, it } from "vitest";
import { createNaturalLanguage } from "./create-natural-language.js";

describe("createNaturalLanguage", () => {
    const english = createNaturalLanguage({
        timeZone: "UTC",
        now: () => new Date("2026-06-15T12:00:00Z"),
    });

    it("resolves a relative date against the bound clock", () => {
        expect(
            english.parseNaturalDate({ text: "tomorrow" })?.toISOString(),
        ).toBe("2026-06-16T00:00:00.000Z");
    });

    it("parses a date range", () => {
        expect(
            english.parseNaturalDateRange({ text: "from Monday to Wednesday" }),
        ).toBeDefined();
    });

    it("finds one date in a sentence", () => {
        expect(english.findDatesInText({ text: "Meet tomorrow" })).toHaveLength(
            1,
        );
    });

    it("throws a RangeError for an invalid week start", () => {
        expect(() => createNaturalLanguage({ weekStartsOn: 9 as 1 })).toThrow(
            RangeError,
        );
    });
});
