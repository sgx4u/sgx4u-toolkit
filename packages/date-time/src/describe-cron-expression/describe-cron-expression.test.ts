import { describe, expect, it } from "vitest";
import { describeCronExpression, parseCronExpression } from "../cron.js";

describe("describeCronExpression", () => {
    it("describes a weekday office schedule in 12-hour time by default", () => {
        expect(describeCronExpression({ schedule: "0 9 * * 1-5" })).toBe(
            "At 09:00 AM, Monday through Friday",
        );
        expect(
            describeCronExpression({
                schedule: "0 9 * * 1-5",
                hourCycle: "h12",
            }),
        ).toBe("At 09:00 AM, Monday through Friday");
        const parsed = parseCronExpression({ expression: "0 9 * * 1-5" });
        expect(parsed).toBeDefined();
        if (parsed !== undefined) {
            expect(describeCronExpression({ schedule: parsed })).toBe(
                "At 09:00 AM, Monday through Friday",
            );
        }
    });

    it("writes midnight on leap day and the first morning of the year", () => {
        expect(describeCronExpression({ schedule: "0 0 29 2 *" })).toBe(
            "At 12:00 AM",
        );
        expect(describeCronExpression({ schedule: "0 0 1 1 *" })).toBe(
            "At 12:00 AM",
        );
        expect(describeCronExpression({ schedule: "0 0 * * 0" })).toBe(
            "At 12:00 AM, Sunday",
        );
    });

    it("uses 24-hour time when hourCycle is h23 and returns an empty string for text that does not parse", () => {
        expect(
            describeCronExpression({
                schedule: "0 9 * * 1-5",
                hourCycle: "h23",
            }),
        ).toBe("At 09:00, Monday through Friday");
        expect(describeCronExpression({ schedule: "not a cron" })).toBe("");
        expect(describeCronExpression({ schedule: "" })).toBe("");
    });

    it("rejects an unknown hour cycle", () => {
        expect(() =>
            describeCronExpression({
                schedule: "0 9 * * *",
                hourCycle: "h24" as "h12",
            }),
        ).toThrow(RangeError);
        expect(() =>
            describeCronExpression({
                schedule: "0 9 * * *",
                hourCycle: "h24" as "h12",
            }),
        ).toThrow(
            'describeCronExpression: expected "hourCycle" to be "h12" or "h23", but received "h24".',
        );
    });
});

describe("describeCronExpression clocks and weekday lists", () => {
    it.each([
        {
            scenario: "one minute of every hour",
            schedule: "5 * * * *",
            expected: "At minute 05 of every hour",
        },
        {
            scenario: "a list of minutes",
            schedule: "*/15 * * * *",
            expected: "At every minute",
        },
        {
            scenario: "an afternoon hour",
            schedule: "0 17 * * *",
            expected: "At 05:00 PM",
        },
        {
            scenario: "a weekday list that is not a range",
            schedule: "0 9 * * 1,3,5",
            expected: "At 09:00 AM, Monday and Wednesday and Friday",
        },
        {
            scenario: "two consecutive weekdays",
            schedule: "0 9 * * 1,2",
            expected: "At 09:00 AM, Monday through Tuesday",
        },
    ])("describes $scenario", ({ schedule, expected }) => {
        expect(describeCronExpression({ schedule })).toBe(expected);
    });
});
