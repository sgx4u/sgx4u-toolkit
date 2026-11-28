import { describe, expect, it } from "vitest";
import { formatTimeZoneName, parseLocaleDate } from "../index.js";

describe("locale dates and zone names", () => {
    it("parses an en-US numeric date and names a zone offset", () => {
        expect(
            parseLocaleDate({
                value: "11/26/2026",
                locale: "en-US",
                timeZone: "UTC",
            })?.toISOString(),
        ).toBe("2026-11-26T00:00:00.000Z");
        expect(
            parseLocaleDate({
                value: "02/30/2026",
                locale: "en-US",
                timeZone: "UTC",
            }),
        ).toBeUndefined();
        expect(
            formatTimeZoneName({
                timeZone: "Asia/Kolkata",
                locale: "en-US",
                style: "longOffset",
                at: "2026-01-01T00:00:00Z",
            }),
        ).toBe("GMT+05:30");
    });
});

describe("parseLocaleDate shape checks and literal pattern parts", () => {
    it("throws a TypeError when value is not a string", () => {
        expect(() => parseLocaleDate({ value: 5 as never })).toThrow(TypeError);
    });

    it("returns undefined for text that is not a date in the default locale", () => {
        expect(
            parseLocaleDate({ value: "nope", timeZone: "UTC" }),
        ).toBeUndefined();
    });

    it.each([
        { scenario: "too few parts", value: "11/26" },
        { scenario: "a non-numeric part", value: "ab/26/2026" },
    ])("returns undefined for $scenario", ({ value }) => {
        expect(
            parseLocaleDate({ value, locale: "en-US", timeZone: "UTC" }),
        ).toBeUndefined();
    });

    it("reads a Bulgarian date that ends with the literal year marker", () => {
        expect(
            parseLocaleDate({
                value: "26.11.2000 г.",
                locale: "bg",
                timeZone: "UTC",
            })?.toISOString(),
        ).toBe("2000-11-26T00:00:00.000Z");
    });

    it("rejects a Bulgarian date whose year marker is not the literal", () => {
        expect(
            parseLocaleDate({
                value: "26.11.2000 5",
                locale: "bg",
                timeZone: "UTC",
            }),
        ).toBeUndefined();
    });
});
