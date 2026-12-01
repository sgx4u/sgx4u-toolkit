import { describe, expect, it } from "vitest";
import { formatDurationCompact } from "../index.js";

describe("formatDurationCompact", () => {
    it("writes the two largest units separated by a space", () => {
        expect(
            formatDurationCompact({ duration: { hours: 1, minutes: 30 } }),
        ).toBe("1h 30m");
        expect(
            formatDurationCompact({
                duration: { hours: 1, minutes: 30 },
                maximumUnitCount: 2,
                separator: " ",
            }),
        ).toBe("1h 30m");
        expect(formatDurationCompact({ duration: 5_400_000 })).toBe("1h 30m");
        expect(formatDurationCompact({ duration: 0 })).toBe("0s");
        expect(formatDurationCompact({ duration: {} })).toBe("0s");
    });

    it("stops after the default two units and keeps a custom separator", () => {
        expect(
            formatDurationCompact({
                duration: { days: 1, hours: 2, minutes: 3 },
            }),
        ).toBe("1d 2h");
        expect(
            formatDurationCompact({
                duration: { days: 366, hours: 1 },
                separator: ", ",
            }),
        ).toBe("366d, 1h");
        expect(
            formatDurationCompact({ duration: { hours: -1, minutes: -30 } }),
        ).toBe("-1h -30m");
        expect(
            formatDurationCompact({ duration: { years: 1, months: 1 } }),
        ).toBe("1y 1mo");
    });

    it("rejects a non-positive unit count and a mixed-sign duration", () => {
        expect(() =>
            formatDurationCompact({
                duration: { hours: 1 },
                maximumUnitCount: 0,
            }),
        ).toThrow(RangeError);
        expect(() =>
            formatDurationCompact({
                duration: { hours: 1 },
                maximumUnitCount: 0,
            }),
        ).toThrow(
            'formatDurationCompact: expected "maximumUnitCount" to be a positive integer, but received 0.',
        );
        expect(
            formatDurationCompact({ duration: { hours: 1, days: -1 } }),
        ).toBeUndefined();
        expect(
            formatDurationCompact({ duration: "1" as never }),
        ).toBeUndefined();
    });
});

describe("formatDurationCompact invalid input", () => {
    it.each([
        {
            scenario: "a string maximumUnitCount",
            duration: { hours: 1 },
            maximumUnitCount: "2" as never,
        },
        {
            scenario: "a fractional maximumUnitCount",
            duration: { hours: 1 },
            maximumUnitCount: 1.5,
        },
        {
            scenario: "a NaN millisecond count",
            duration: Number.NaN,
            maximumUnitCount: 2,
        },
        {
            scenario: "an unusable duration object",
            duration: "nope" as never,
            maximumUnitCount: 2,
        },
    ])("returns undefined for $scenario", ({ duration, maximumUnitCount }) => {
        expect(
            formatDurationCompact({ duration, maximumUnitCount }),
        ).toBeUndefined();
    });

    it("formats a plain millisecond count", () => {
        expect(formatDurationCompact({ duration: 90_000 })).toBe("1m 30s");
    });
});

describe("formatDurationCompact plain millisecond counts", () => {
    it.each([
        {
            scenario: "positive",
            duration: 90_061_001,
            expected: "1d 1h 1m 1s 1ms",
        },
        {
            scenario: "negative",
            duration: -90_061_001,
            expected: "-1d -1h -1m -1s -1ms",
        },
    ])("splits a $scenario count into every unit", ({ duration, expected }) => {
        expect(formatDurationCompact({ duration, maximumUnitCount: 6 })).toBe(
            expected,
        );
    });
});
