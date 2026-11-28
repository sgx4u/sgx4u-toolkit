import { describe, expect, it } from "vitest";
import { isSameUnit } from "../index.js";

describe("isSameUnit", () => {
    it("uses the zone's calendar day, including across midnight UTC", () => {
        expect(
            isSameUnit({
                first: "2024-06-15T23:00:00Z",
                second: "2024-06-16T02:00:00Z",
                unit: "day",
                timeZone: "Asia/Kolkata",
            }),
        ).toBe(true);
        expect(
            isSameUnit({
                first: "2024-03-10T05:30:00Z",
                second: "2024-03-10T06:30:00Z",
                unit: "day",
                timeZone: "America/New_York",
            }),
        ).toBe(true);
    });
});

describe("isSameUnit unusable dates", () => {
    it.each([
        { scenario: "first", first: "nope", second: "2026-01-01T00:00:00Z" },
        { scenario: "second", first: "2026-01-01T00:00:00Z", second: "nope" },
    ])(
        "returns false when the $scenario is not a date",
        ({ first, second }) => {
            expect(
                isSameUnit({ first, second, unit: "day", timeZone: "UTC" }),
            ).toBe(false);
        },
    );
});
