import { describe, expect, it } from "vitest";
import { formatDate } from "../index.js";

describe("formatDate", () => {
    it("formats numeric tokens in the zone and keeps quoted text", () => {
        expect(
            formatDate({
                date: "2026-11-25T22:00:00.000Z",
                pattern: "yyyy-MM-dd HH:mm",
                timeZone: "Asia/Kolkata",
            }),
        ).toBe("2026-11-26 03:30");
        expect(
            formatDate({
                date: "2026-11-26T03:30:00.000Z",
                pattern: "'Q'QQ yyyy",
                timeZone: "UTC",
            }),
        ).toBe("Q04 2026");
        expect(
            formatDate({
                date: "2026-11-26T00:00:00.000Z",
                pattern: "XXX",
                timeZone: "UTC",
            }),
        ).toBe("Z");
    });

    it("throws for an unknown token and reads a month name from Intl", () => {
        expect(() =>
            formatDate({
                date: "2026-11-26T00:00:00Z",
                pattern: "yyyy-QQQQQ",
                timeZone: "UTC",
            }),
        ).toThrow(RangeError);
        expect(
            formatDate({
                date: "2026-11-26T00:00:00Z",
                pattern: "MMMM",
                timeZone: "UTC",
                locale: "en-US",
            }),
        ).toBe("November");
    });

    it("returns undefined for an invalid date and throws when pattern is not a string", () => {
        expect(
            formatDate({
                date: "nope",
                pattern: "yyyy-MM-dd",
            }),
        ).toBeUndefined();
        expect(() =>
            formatDate({
                date: "2026-01-01T00:00:00Z",
                pattern: 1 as unknown as string,
            }),
        ).toThrow(TypeError);
    });
});

describe("formatDate quoting, week years, and clock edge cases", () => {
    it.each([
        {
            scenario: "a doubled quote inside quoted text",
            date: "2026-11-26T10:00:00Z",
            pattern: "yyyy 'o''clock'",
            expected: "2026 o'clock",
        },
        {
            scenario: "an unterminated quote",
            date: "2026-11-26T10:00:00Z",
            pattern: "yyyy 'abc",
            expected: "2026 abc",
        },
        {
            scenario: "the short week year at a year boundary",
            date: "2027-01-01T12:00:00Z",
            pattern: "Y",
            expected: "2026",
        },
        {
            scenario: "the padded week year at a year boundary",
            date: "2027-01-01T12:00:00Z",
            pattern: "YYYY",
            expected: "2026",
        },
        {
            scenario: "hour twelve at midnight",
            date: "2026-11-26T00:30:00Z",
            pattern: "h",
            expected: "12",
        },
        {
            scenario: "hour twenty-four at midnight",
            date: "2026-11-26T00:30:00Z",
            pattern: "k",
            expected: "24",
        },
        {
            scenario: "a negative year",
            date: new Date(Date.UTC(-5, 0, 1)),
            pattern: "yyyy",
            expected: "-0005",
        },
        {
            scenario: "the zone name",
            date: "2026-11-26T10:00:00Z",
            pattern: "VV",
            expected: "UTC",
        },
    ])("formats $scenario", ({ date, pattern, expected }) => {
        expect(
            formatDate({ date, pattern, timeZone: "UTC", locale: "en-US" }),
        ).toBe(expected);
    });

    it("numbers the weekday from the first locale in a list", () => {
        expect(
            formatDate({
                date: "2026-11-26T10:00:00Z",
                pattern: "e",
                timeZone: "UTC",
                locale: ["en-US", "de"],
            }),
        ).toBe("5");
    });
});
