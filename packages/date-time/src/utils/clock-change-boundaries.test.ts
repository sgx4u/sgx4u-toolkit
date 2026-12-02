import fc from "fast-check";
import { Temporal } from "temporal-polyfill";
import { describe, expect, it } from "vitest";
import { endOfUnit, isSameUnit, roundToUnit, startOfUnit } from "../index.js";

const seed = 20_261_203;

/** Zones whose clocks change at or near midnight, or by a fraction of an hour. */
const zones = [
    "America/Havana",
    "America/Sao_Paulo",
    "America/Asuncion",
    "Asia/Beirut",
    "Africa/Cairo",
    "Africa/Casablanca",
    "Asia/Kathmandu",
    "Australia/Lord_Howe",
    "America/St_Johns",
    "America/New_York",
    "Europe/Dublin",
    "Pacific/Apia",
] as const;

function zoned(epochMilliseconds: number, timeZone: string) {
    return Temporal.Instant.fromEpochMilliseconds(
        epochMilliseconds,
    ).toZonedDateTimeISO(timeZone);
}

function iso(date: Date | undefined): string | undefined {
    return date?.toISOString();
}

describe("a day that starts after, or begins twice, at midnight", () => {
    it("ends the day at the next midnight when midnight was skipped", () => {
        // Sao Paulo skipped 00:00-01:00 on 1991-10-20, so the day began at 01:00.
        expect(
            iso(
                endOfUnit({
                    date: "1991-10-20T03:17:00Z",
                    unit: "day",
                    timeZone: "America/Sao_Paulo",
                }),
            ),
        ).toBe("1991-10-21T01:59:59.999Z");
        // Cairo skipped midnight on 2027-04-30, the last Friday of April.
        expect(
            iso(
                roundToUnit({
                    date: "2027-04-30T05:48:19.403Z",
                    unit: "day",
                    mode: "up",
                    timeZone: "Africa/Cairo",
                }),
            ),
        ).toBe("2027-04-30T21:00:00.000Z");
    });

    it("ends a month, quarter, and year at midnight when its first midnight was skipped", () => {
        // Kathmandu moved from +05:30 to +05:45 at 1986-01-01 00:00 local.
        for (const [unit, end] of [
            ["year", "1986-12-31T18:14:59.999Z"],
            ["quarter", "1986-03-31T18:14:59.999Z"],
            ["month", "1986-01-31T18:14:59.999Z"],
        ] as const) {
            expect(
                iso(
                    endOfUnit({
                        date: "1985-12-31T18:54:00Z",
                        unit,
                        timeZone: "Asia/Kathmandu",
                    }),
                ),
            ).toBe(end);
        }
    });

    it("starts a day, month, and the next day at the first midnight when midnight repeats", () => {
        // Havana repeated 00:00-01:00 on 2026-11-01, so that day is 25 hours.
        const timeZone = "America/Havana";
        for (const date of [
            "2026-11-01T04:30:00Z",
            "2026-11-01T05:30:00Z",
            "2026-11-01T14:00:00Z",
        ]) {
            expect(iso(startOfUnit({ date, unit: "day", timeZone }))).toBe(
                "2026-11-01T04:00:00.000Z",
            );
            expect(iso(endOfUnit({ date, unit: "day", timeZone }))).toBe(
                "2026-11-02T04:59:59.999Z",
            );
            expect(iso(startOfUnit({ date, unit: "month", timeZone }))).toBe(
                "2026-11-01T04:00:00.000Z",
            );
        }
        expect(
            isSameUnit({
                first: "2026-11-01T04:30:00Z",
                second: "2026-11-01T14:00:00Z",
                unit: "day",
                timeZone,
            }),
        ).toBe(true);
    });
});

describe("rounding to an hour or minute across a clock change", () => {
    it.each([
        {
            scenario: "after spring forward in New York",
            date: "2024-03-10T19:20:00Z",
            timeZone: "America/New_York",
            down: "2024-03-10T19:00:00.000Z",
            nearest: "2024-03-10T19:00:00.000Z",
            up: "2024-03-10T20:00:00.000Z",
        },
        {
            scenario: "after fall back in New York",
            date: "2024-11-03T19:20:00Z",
            timeZone: "America/New_York",
            down: "2024-11-03T19:00:00.000Z",
            nearest: "2024-11-03T19:00:00.000Z",
            up: "2024-11-03T20:00:00.000Z",
        },
        {
            scenario: "in the second pass through a repeated hour",
            date: "2024-11-03T06:20:00Z",
            timeZone: "America/New_York",
            down: "2024-11-03T06:00:00.000Z",
            nearest: "2024-11-03T06:00:00.000Z",
            up: "2024-11-03T07:00:00.000Z",
        },
        {
            scenario: "before an hour that daylight saving skips",
            date: "2024-03-10T06:50:00Z",
            timeZone: "America/New_York",
            down: "2024-03-10T06:00:00.000Z",
            nearest: "2024-03-10T07:00:00.000Z",
            up: "2024-03-10T07:00:00.000Z",
        },
        {
            scenario: "in a half-hour zone after its change",
            date: "2000-04-03T00:22:02.714Z",
            timeZone: "America/St_Johns",
            down: "2000-04-02T23:30:00.000Z",
            nearest: "2000-04-03T00:30:00.000Z",
            up: "2000-04-03T00:30:00.000Z",
        },
    ] as const)(
        "rounds an hour $scenario",
        ({ date, timeZone, down, nearest, up }) => {
            for (const [mode, expected] of [
                ["down", down],
                ["nearest", nearest],
                ["up", up],
            ] as const) {
                expect(
                    iso(roundToUnit({ date, unit: "hour", mode, timeZone })),
                ).toBe(expected);
            }
        },
    );

    it("rounds a quarter hour after a clock change", () => {
        expect(
            iso(
                roundToUnit({
                    date: "2024-03-10T19:20:00Z",
                    unit: "minute",
                    increment: 15,
                    mode: "down",
                    timeZone: "America/New_York",
                }),
            ),
        ).toBe("2024-03-10T19:15:00.000Z");
    });
});

describe("against Temporal near clock changes", () => {
    /** An instant within a day of a transition in a zone from the list. */
    const nearTransition = fc
        .record({
            zone: fc.constantFrom(...zones),
            start: fc.integer({
                min: Date.UTC(1970, 0, 1),
                max: Date.UTC(2060, 0, 1),
            }),
            offset: fc.integer({ min: -90, max: 90 }),
            step: fc.constantFrom(1, 10, 60),
        })
        .map(({ zone, start, offset, step }) => {
            const next = zoned(start, zone).getTimeZoneTransition("next");
            const base = next?.epochMilliseconds ?? start;
            return { zone, at: base + offset * step * 60_000 };
        });

    it("starts and ends a day, month, and year where Temporal does", () => {
        fc.assert(
            fc.property(nearTransition, ({ zone, at }) => {
                const z = zoned(at, zone);
                const starts = {
                    day: z.startOfDay(),
                    month: z.with({ day: 1 }).startOfDay(),
                    year: z.with({ month: 1, day: 1 }).startOfDay(),
                };
                const nextStarts = {
                    day: z.add({ days: 1 }).startOfDay(),
                    month: z.with({ day: 1 }).add({ months: 1 }).startOfDay(),
                    year: z
                        .with({ month: 1, day: 1 })
                        .add({ years: 1 })
                        .startOfDay(),
                };
                for (const unit of ["day", "month", "year"] as const) {
                    const date = new Date(at);
                    expect(
                        startOfUnit({ date, unit, timeZone: zone })?.getTime(),
                    ).toBe(starts[unit].epochMilliseconds);
                    expect(
                        endOfUnit({ date, unit, timeZone: zone })?.getTime(),
                    ).toBe(nextStarts[unit].epochMilliseconds - 1);
                }
            }),
            { numRuns: 80, seed },
        );
    }, 30_000);

    it("rounds to a day, hour, and minute where Temporal does", () => {
        fc.assert(
            fc.property(nearTransition, ({ zone, at }) => {
                const z = zoned(at, zone);
                for (const unit of ["day", "hour", "minute"] as const) {
                    for (const [mode, roundingMode] of [
                        ["down", "floor"],
                        ["up", "ceil"],
                        ["nearest", "halfExpand"],
                    ] as const) {
                        expect(
                            roundToUnit({
                                date: new Date(at),
                                unit,
                                mode,
                                timeZone: zone,
                            })?.getTime(),
                        ).toBe(
                            z.round({ smallestUnit: unit, roundingMode })
                                .epochMilliseconds,
                        );
                    }
                }
            }),
            { numRuns: 80, seed },
        );
    }, 30_000);
});
