import { describe, expect, it } from "vitest";
import { isSameInstant } from "../index.js";

describe("isSameInstant", () => {
    it("matches the same millisecond from a string or a timestamp", () => {
        expect(
            isSameInstant({ first: 0, second: "1970-01-01T00:00:00.000Z" }),
        ).toBe(true);
        expect(
            isSameInstant({ first: 0, second: "1970-01-01T00:00:00.001Z" }),
        ).toBe(false);
    });

    it("matches a Date against itself and against its ISO string", () => {
        const instant = new Date("2026-01-01T00:00:00Z");
        expect(isSameInstant({ first: instant, second: instant })).toBe(true);
        expect(
            isSameInstant({ first: instant, second: instant.toISOString() }),
        ).toBe(true);
    });
});

describe("isSameInstant unusable dates", () => {
    it.each([
        { scenario: "first", first: "nope", second: "2026-01-01T00:00:00Z" },
        { scenario: "second", first: "2026-01-01T00:00:00Z", second: "nope" },
        { scenario: "both", first: "nope", second: "nope" },
    ])(
        "returns false when the $scenario is not a date",
        ({ first, second }) => {
            expect(isSameInstant({ first, second })).toBe(false);
        },
    );
});
