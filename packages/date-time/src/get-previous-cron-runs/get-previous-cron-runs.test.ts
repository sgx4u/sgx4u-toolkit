import { describe, expect, it, vi } from "vitest";
import { getPreviousCronRuns, parseCronExpression } from "../cron.js";
import { getLocalTimeZone } from "../index.js";

describe("getPreviousCronRuns", () => {
    it("returns the 09:00 run earlier the same day", () => {
        expect(
            (getPreviousCronRuns({
                schedule: "0 9 * * *",
                now: "2026-11-26T10:00:00Z",
                timeZone: "UTC",
            }) ?? [])[0]?.toISOString(),
        ).toBe("2026-11-26T09:00:00.000Z");
    });

    it("excludes a run at now or at startDate and skips the weekend", () => {
        expect(
            (getPreviousCronRuns({
                schedule: "0 9 * * *",
                now: "2026-11-26T09:00:00.000Z",
                timeZone: "UTC",
            }) ?? [])[0]?.toISOString(),
        ).toBe("2026-11-25T09:00:00.000Z");
        expect(
            (getPreviousCronRuns({
                schedule: "0 9 * * 1-5",
                now: "2026-11-30T08:00:00Z",
                timeZone: "UTC",
            }) ?? [])[0]?.toISOString(),
        ).toBe("2026-11-27T09:00:00.000Z");
        expect(
            (
                getPreviousCronRuns({
                    schedule: "0 9 * * *",
                    now: "2026-11-26T10:00:00Z",
                    timeZone: "UTC",
                    count: 2,
                }) ?? []
            ).map((run) => run.toISOString()),
        ).toEqual(["2026-11-26T09:00:00.000Z", "2026-11-25T09:00:00.000Z"]);
        expect(
            getPreviousCronRuns({
                schedule: "0 9 * * *",
                now: "2026-11-26T10:00:00Z",
                timeZone: "UTC",
                startDate: "2026-11-26T09:00:00.000Z",
            }),
        ).toEqual([]);
        expect(
            getPreviousCronRuns({
                schedule: "not a cron",
                now: "2026-11-26T10:00:00Z",
            }),
        ).toEqual([]);
        expect(
            getPreviousCronRuns({
                schedule: "@reboot",
                now: "2026-11-26T10:00:00Z",
            }),
        ).toEqual([]);
    });

    it("rejects a count outside 1 through 1000", () => {
        expect(() =>
            getPreviousCronRuns({
                schedule: "0 9 * * *",
                now: "2026-11-26T10:00:00Z",
                count: 0,
            }),
        ).toThrow(RangeError);
        expect(() =>
            getPreviousCronRuns({
                schedule: "0 9 * * *",
                now: "2026-11-26T10:00:00Z",
                count: 0,
            }),
        ).toThrow('"count"');
        expect(() =>
            getPreviousCronRuns({
                schedule: "0 9 * * *",
                now: "2026-11-26T10:00:00Z",
                count: 1001,
            }),
        ).toThrow('"count"');
        expect(() =>
            getPreviousCronRuns({
                schedule: "0 9 * * *",
                now: "2026-11-26T10:00:00Z",
                count: "1" as never,
            }),
        ).toThrow(TypeError);
        expect(() =>
            getPreviousCronRuns({
                schedule: "0 9 * * *",
                now: "2026-11-26T10:00:00Z",
                count: "1" as never,
            }),
        ).toThrow('"count"');
    });

    it("defaults count to 1 and timeZone to the system zone", () => {
        const now = "2026-11-26T10:00:00Z";
        expect(
            (getPreviousCronRuns({ schedule: "0 9 * * *", now }) ?? []).map(
                (run) => run.toISOString(),
            ),
        ).toEqual(
            (
                getPreviousCronRuns({
                    schedule: "0 9 * * *",
                    now,
                    count: 1,
                    timeZone: getLocalTimeZone(),
                }) ?? []
            ).map((run) => run.toISOString()),
        );
    });

    it("reads 09:00 in New York as 13:00 UTC in July and skips the missing 02:00", () => {
        expect(
            (getPreviousCronRuns({
                schedule: "0 9 * * *",
                now: "2026-07-15T14:00:00Z",
                timeZone: "America/New_York",
            }) ?? [])[0]?.toISOString(),
        ).toBe("2026-07-15T13:00:00.000Z");
        expect(
            (getPreviousCronRuns({
                schedule: "0 9 * * *",
                now: "2026-01-15T15:00:00Z",
                timeZone: "America/New_York",
            }) ?? [])[0]?.toISOString(),
        ).toBe("2026-01-15T14:00:00.000Z");
        expect(
            (getPreviousCronRuns({
                schedule: "0 2 * * *",
                now: "2024-03-10T12:00:00Z",
                timeZone: "America/New_York",
            }) ?? [])[0]?.toISOString(),
        ).toBe("2024-03-09T07:00:00.000Z");
    });
});

describe("getPreviousCronRuns system clock, invalid now, and invalid schedule", () => {
    it("starts from the system clock when now is omitted", () => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date("2026-06-15T10:00:00Z"));
        try {
            expect(
                getPreviousCronRuns({
                    schedule: "0 9 * * *",
                    count: 1,
                    timeZone: "UTC",
                })?.[0]?.toISOString(),
            ).toBe("2026-06-15T09:00:00.000Z");
        } finally {
            vi.useRealTimers();
        }
    });

    it("returns undefined when now is not a date", () => {
        expect(
            getPreviousCronRuns({
                schedule: "0 9 * * *",
                now: "nope",
                timeZone: "UTC",
            }),
        ).toBeUndefined();
    });

    it("returns undefined when startDate is not a date", () => {
        expect(
            getPreviousCronRuns({
                schedule: "0 9 * * *",
                now: "2026-06-15T10:00:00Z",
                startDate: "nope",
                timeZone: "UTC",
            }),
        ).toBeUndefined();
    });

    it("returns no runs when the schedule text cannot be parsed", () => {
        expect(
            getPreviousCronRuns({
                schedule: "not a cron",
                now: "2026-06-15T10:00:00Z",
                timeZone: "UTC",
            }),
        ).toEqual([]);
    });
});

describe("getPreviousCronRuns parsed schedule", () => {
    it("accepts a schedule that was already parsed", () => {
        const schedule = parseCronExpression({ expression: "0 9 * * *" });
        expect(
            getPreviousCronRuns({
                schedule: schedule!,
                count: 1,
                now: "2026-06-15T10:00:00Z",
                timeZone: "UTC",
            })?.[0]?.toISOString(),
        ).toBe("2026-06-15T09:00:00.000Z");
    });
});

describe("getPreviousCronRuns with both a day of the month and a weekday", () => {
    it("runs on either the first of the month or a Monday", () => {
        expect(
            getPreviousCronRuns({
                schedule: "0 0 1 * MON",
                now: "2026-11-10T12:00:00Z",
                count: 3,
                timeZone: "UTC",
            })?.map((date) => date.toISOString()),
        ).toEqual([
            "2026-11-09T00:00:00.000Z",
            "2026-11-02T00:00:00.000Z",
            "2026-11-01T00:00:00.000Z",
        ]);
    });
});
