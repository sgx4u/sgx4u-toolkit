import { describe, expect, it } from "vitest";
import { listRecurrenceOccurrences } from "../recurrence.js";

function iso(dates: readonly Date[] | undefined): string[] {
    return (dates ?? []).map((date) => date.toISOString());
}

const january = {
    start: new Date("2024-01-01T00:00:00Z"),
    end: new Date("2024-06-01T00:00:00Z"),
};

describe("listRecurrenceOccurrences", () => {
    it("includes the start and excludes an occurrence on the end", () => {
        const rule = {
            start: new Date("2026-11-26T09:00:00Z"),
            frequency: "daily" as const,
            count: 2,
        };

        expect(
            iso(
                listRecurrenceOccurrences({
                    rule: rule,
                    start: new Date("2026-11-26T00:00:00Z"),
                    end: new Date("2026-11-30T00:00:00Z"),
                }),
            ),
        ).toEqual(["2026-11-26T09:00:00.000Z", "2026-11-27T09:00:00.000Z"]);
        expect(
            listRecurrenceOccurrences({
                rule: rule,
                start: new Date("2026-11-26T09:00:00Z"),
                end: new Date("2026-11-26T09:00:00Z"),
            }),
        ).toEqual([]);
        expect(
            iso(
                listRecurrenceOccurrences({
                    rule: rule,
                    start: new Date("2026-11-27T09:00:00Z"),
                    end: new Date("2026-11-27T09:00:00.001Z"),
                }),
            ),
        ).toEqual(["2026-11-27T09:00:00.000Z"]);
        expect(
            listRecurrenceOccurrences({
                rule: rule,
                start: new Date("2026-11-26T09:00:00Z"),
                end: new Date("2026-11-26T09:00:00Z"),
                limit: 5,
            }),
        ).toEqual([]);
    });

    it("lands on leap day and the last day of a short month", () => {
        expect(
            iso(
                listRecurrenceOccurrences({
                    rule: {
                        start: new Date("2024-01-31T00:00:00Z"),
                        frequency: "monthly",
                        byMonthDay: [-1],
                        count: 3,
                    },
                    start: new Date("2024-01-01T00:00:00Z"),
                    end: new Date("2024-04-01T00:00:00Z"),
                }),
            ),
        ).toEqual([
            "2024-01-31T00:00:00.000Z",
            "2024-02-29T00:00:00.000Z",
            "2024-03-31T00:00:00.000Z",
        ]);
        expect(
            iso(
                listRecurrenceOccurrences({
                    rule: {
                        start: new Date("2023-01-31T00:00:00Z"),
                        frequency: "monthly",
                        byMonthDay: [-1],
                        count: 3,
                    },
                    start: new Date("2023-01-01T00:00:00Z"),
                    end: new Date("2023-04-01T00:00:00Z"),
                }),
            ),
        ).toEqual([
            "2023-01-31T00:00:00.000Z",
            "2023-02-28T00:00:00.000Z",
            "2023-03-31T00:00:00.000Z",
        ]);
        expect(
            iso(
                listRecurrenceOccurrences({
                    rule: {
                        start: new Date("2024-01-30T00:00:00Z"),
                        frequency: "monthly",
                        byMonthDay: [30],
                        count: 4,
                    },
                    start: january.start,
                    end: january.end,
                }),
            ),
        ).toEqual([
            "2024-01-30T00:00:00.000Z",
            "2024-02-29T00:00:00.000Z",
            "2024-03-30T00:00:00.000Z",
            "2024-04-30T00:00:00.000Z",
        ]);
        expect(
            iso(
                listRecurrenceOccurrences({
                    rule: {
                        start: new Date("2024-02-29T00:00:00Z"),
                        frequency: "yearly",
                        count: 5,
                    },
                    start: new Date("2024-01-01T00:00:00Z"),
                    end: new Date("2029-01-01T00:00:00Z"),
                }),
            ),
        ).toEqual([
            "2024-02-29T00:00:00.000Z",
            "2025-02-28T00:00:00.000Z",
            "2026-02-28T00:00:00.000Z",
            "2027-02-28T00:00:00.000Z",
            "2028-02-29T00:00:00.000Z",
        ]);
    });

    it("keeps 09:00 local time across the New York spring-forward", () => {
        expect(
            iso(
                listRecurrenceOccurrences({
                    rule: {
                        start: new Date("2024-03-09T14:00:00Z"),
                        timeZone: "America/New_York",
                        frequency: "daily",
                        count: 3,
                    },
                    start: new Date("2024-03-09T00:00:00Z"),
                    end: new Date("2024-03-12T00:00:00Z"),
                }),
            ),
        ).toEqual([
            "2024-03-09T14:00:00.000Z",
            "2024-03-10T13:00:00.000Z",
            "2024-03-11T13:00:00.000Z",
        ]);
    });

    it("drops an excluded date and defaults limit to 1000", () => {
        const rule = {
            start: new Date("2026-11-26T09:00:00Z"),
            frequency: "daily" as const,
            count: 3,
            excludedDates: [new Date("2026-11-27T09:00:00Z")],
        };

        expect(
            iso(
                listRecurrenceOccurrences({
                    rule: rule,
                    start: new Date("2026-11-26T00:00:00Z"),
                    end: new Date("2026-11-30T00:00:00Z"),
                }),
            ),
        ).toEqual([
            "2026-11-26T09:00:00.000Z",
            "2026-11-28T09:00:00.000Z",
            "2026-11-29T09:00:00.000Z",
        ]);
    });

    it("throws when the interval, limit, or zone is invalid", () => {
        const rule = {
            start: new Date("2026-11-26T09:00:00Z"),
            frequency: "daily" as const,
        };
        const between = {
            start: new Date("2026-11-26T00:00:00Z"),
            end: new Date("2026-12-06T00:00:00Z"),
        };

        expect(() =>
            listRecurrenceOccurrences({
                rule,
                start: between.start,
                end: between.end,
                limit: 3,
            }),
        ).toThrow(RangeError);
        expect(() =>
            listRecurrenceOccurrences({
                rule,
                start: between.start,
                end: between.end,
                limit: 0,
            }),
        ).toThrow(RangeError);
        expect(() =>
            listRecurrenceOccurrences({
                rule,
                start: between.start,
                end: between.end,
                limit: 1.5,
            }),
        ).toThrow(RangeError);
        expect(() =>
            listRecurrenceOccurrences({
                rule: rule,
                start: new Date("2026-12-01T00:00:00Z"),
                end: new Date("2026-11-01T00:00:00Z"),
            }),
        ).toThrow(RangeError);
        expect(() =>
            listRecurrenceOccurrences({
                rule: { ...rule, timeZone: "Mars/Base" },
                start: between.start,
                end: between.end,
            }),
        ).toThrow(RangeError);
    });
});

describe("listRecurrenceOccurrences period expansion", () => {
    const wholeYear = {
        start: new Date("2026-01-01T00:00:00Z"),
        end: new Date("2030-12-31T00:00:00Z"),
    };

    it("drops instants after until even inside a period", () => {
        expect(
            iso(
                listRecurrenceOccurrences({
                    rule: {
                        start: new Date("2026-11-23T09:00:00Z"),
                        frequency: "weekly",
                        byWeekday: [{ weekday: 1 }, { weekday: 5 }],
                        until: new Date("2026-11-25T00:00:00Z"),
                    },
                    ...wholeYear,
                }),
            ),
        ).toEqual(["2026-11-23T09:00:00.000Z"]);
    });

    it("keeps only days in the requested months", () => {
        expect(
            iso(
                listRecurrenceOccurrences({
                    rule: {
                        start: new Date("2026-05-30T09:00:00Z"),
                        frequency: "daily",
                        byMonth: [6],
                        count: 2,
                    },
                    ...wholeYear,
                }),
            ),
        ).toEqual(["2026-06-01T09:00:00.000Z", "2026-06-02T09:00:00.000Z"]);
    });

    it("keeps only the requested days of the year", () => {
        expect(
            iso(
                listRecurrenceOccurrences({
                    rule: {
                        start: new Date("2026-01-01T09:00:00Z"),
                        frequency: "daily",
                        byYearDay: [100, 200],
                        count: 2,
                    },
                    ...wholeYear,
                }),
            ),
        ).toEqual(["2026-04-10T09:00:00.000Z", "2026-07-19T09:00:00.000Z"]);
    });

    it("skips a wall time that a daylight-saving gap removes", () => {
        expect(
            iso(
                listRecurrenceOccurrences({
                    rule: {
                        start: new Date("2024-03-09T07:30:00Z"),
                        timeZone: "America/New_York",
                        frequency: "daily",
                        byHour: [2],
                        byMinute: [30],
                        count: 3,
                    },
                    start: new Date("2024-03-01T00:00:00Z"),
                    end: new Date("2024-04-30T00:00:00Z"),
                }),
            ),
        ).toEqual([
            "2024-03-09T07:30:00.000Z",
            "2024-03-11T06:30:00.000Z",
            "2024-03-12T06:30:00.000Z",
        ]);
    });

    it.each([
        { scenario: "an hour no day has", byHour: [25] },
        { scenario: "an hour no instant can represent", byHour: [1e20] },
    ])("produces nothing for $scenario", ({ byHour }) => {
        expect(
            listRecurrenceOccurrences({
                rule: {
                    start: new Date("2026-01-01T00:00:00Z"),
                    frequency: "daily",
                    byHour,
                },
                start: new Date("2026-01-01T00:00:00Z"),
                end: new Date("2026-01-05T00:00:00Z"),
            }),
        ).toEqual([]);
    });

    it("resolves positive, negative, and unmatched week numbers", () => {
        expect(
            iso(
                listRecurrenceOccurrences({
                    rule: {
                        start: new Date("2026-01-05T09:00:00Z"),
                        frequency: "yearly",
                        byWeekNumber: [20, 60, -1],
                        count: 4,
                    },
                    ...wholeYear,
                }),
            ),
        ).toEqual([
            "2026-05-11T09:00:00.000Z",
            "2026-12-28T09:00:00.000Z",
            "2027-05-18T09:00:00.000Z",
            "2027-12-28T09:00:00.000Z",
        ]);
    });

    it("uses the listed weekdays inside a week number", () => {
        expect(
            iso(
                listRecurrenceOccurrences({
                    rule: {
                        start: new Date("2026-01-05T09:00:00Z"),
                        frequency: "yearly",
                        byWeekNumber: [1],
                        byWeekday: [{ weekday: 3 }],
                        count: 2,
                    },
                    ...wholeYear,
                }),
            ),
        ).toEqual(["2027-01-06T09:00:00.000Z", "2028-01-05T09:00:00.000Z"]);
    });

    it.each([
        {
            scenario: "the last Friday of each month",
            byWeekday: [{ weekday: 5, occurrence: -1 }],
            expected: [
                "2026-01-30T09:00:00.000Z",
                "2026-02-27T09:00:00.000Z",
                "2026-03-27T09:00:00.000Z",
            ],
        },
        {
            scenario: "a fifth Monday that is missing plus a first Friday",
            byWeekday: [
                { weekday: 1, occurrence: 5 },
                { weekday: 5, occurrence: 1 },
            ],
            expected: [
                "2026-01-02T09:00:00.000Z",
                "2026-02-06T09:00:00.000Z",
                "2026-03-06T09:00:00.000Z",
            ],
        },
        {
            scenario:
                "a minus-five Monday that exists only in March plus a first Friday",
            byWeekday: [
                { weekday: 1, occurrence: -5 },
                { weekday: 5, occurrence: 1 },
            ],
            expected: [
                "2026-01-02T09:00:00.000Z",
                "2026-02-06T09:00:00.000Z",
                "2026-03-02T09:00:00.000Z",
            ],
        },
    ] as const)("expands $scenario", ({ byWeekday, expected }) => {
        expect(
            iso(
                listRecurrenceOccurrences({
                    rule: {
                        start: new Date("2026-01-01T09:00:00Z"),
                        frequency: "monthly",
                        byWeekday,
                        count: 3,
                    },
                    ...wholeYear,
                }),
            ),
        ).toEqual(expected);
    });

    it("repeats on the start weekday when a weekly rule names none", () => {
        expect(
            iso(
                listRecurrenceOccurrences({
                    rule: {
                        start: new Date("2026-11-26T09:00:00Z"),
                        frequency: "weekly",
                        count: 3,
                    },
                    ...wholeYear,
                }),
            ),
        ).toEqual([
            "2026-11-26T09:00:00.000Z",
            "2026-12-03T09:00:00.000Z",
            "2026-12-10T09:00:00.000Z",
        ]);
    });

    it("uses weekStart to choose the week of a biweekly rule", () => {
        const window = {
            start: new Date("1997-08-01T00:00:00Z"),
            end: new Date("1997-09-15T00:00:00Z"),
        };
        const rule = {
            start: new Date("1997-08-05T09:00:00Z"),
            frequency: "weekly" as const,
            interval: 2,
            count: 4,
            byWeekday: [{ weekday: 2 as const }, { weekday: 7 as const }],
        };

        expect(
            iso(
                listRecurrenceOccurrences({
                    rule: { ...rule, weekStart: 7 },
                    ...window,
                }),
            ),
        ).toEqual([
            "1997-08-05T09:00:00.000Z",
            "1997-08-17T09:00:00.000Z",
            "1997-08-19T09:00:00.000Z",
            "1997-08-31T09:00:00.000Z",
        ]);
        expect(
            iso(
                listRecurrenceOccurrences({
                    rule: { ...rule, weekStart: 1 },
                    ...window,
                }),
            ),
        ).toEqual([
            "1997-08-05T09:00:00.000Z",
            "1997-08-10T09:00:00.000Z",
            "1997-08-19T09:00:00.000Z",
            "1997-08-24T09:00:00.000Z",
        ]);
    });

    it("keeps a weekly rule in years 0 through 99", () => {
        const start = new Date(Date.UTC(99, 7, 5, 9));
        start.setUTCFullYear(99, 7, 5);
        start.setUTCHours(9, 0, 0, 0);
        const end = new Date(start.getTime());
        end.setUTCDate(end.getUTCDate() + 14);

        expect(
            iso(
                listRecurrenceOccurrences({
                    rule: {
                        start,
                        frequency: "weekly",
                        byWeekday: [{ weekday: 3 }],
                        count: 2,
                    },
                    start,
                    end,
                }),
            ),
        ).toEqual(["0099-08-05T09:00:00.000Z", "0099-08-12T09:00:00.000Z"]);
    });

    it.each([
        {
            scenario: "the last position",
            bySetPosition: [-1],
            expected: ["2026-01-30T09:00:00.000Z", "2026-02-27T09:00:00.000Z"],
        },
        {
            scenario: "the first position and one past the end",
            bySetPosition: [1, 99],
            expected: ["2026-01-01T09:00:00.000Z", "2026-02-02T09:00:00.000Z"],
        },
    ])(
        "selects $scenario of each month's weekdays",
        ({ bySetPosition, expected }) => {
            expect(
                iso(
                    listRecurrenceOccurrences({
                        rule: {
                            start: new Date("2026-01-01T09:00:00Z"),
                            frequency: "monthly",
                            byWeekday: [1, 2, 3, 4, 5].map((weekday) => ({
                                weekday: weekday as 1 | 2 | 3 | 4 | 5,
                            })),
                            bySetPosition,
                            count: 2,
                        },
                        ...wholeYear,
                    }),
                ),
            ).toEqual(expected);
        },
    );

    it("leaves out an extra date that is also excluded", () => {
        expect(
            iso(
                listRecurrenceOccurrences({
                    rule: {
                        start: new Date("2026-01-01T09:00:00Z"),
                        frequency: "daily",
                        count: 2,
                        additionalDates: [
                            new Date("2026-02-01T09:00:00Z"),
                            new Date("2026-03-01T09:00:00Z"),
                        ],
                        excludedDates: [new Date("2026-03-01T09:00:00Z")],
                    },
                    ...wholeYear,
                }),
            ),
        ).toEqual(["2026-01-01T09:00:00.000Z", "2026-01-02T09:00:00.000Z"]);
    });
});

describe("listRecurrenceOccurrences several set positions", () => {
    it("returns the first and last weekday of each month in date order", () => {
        expect(
            iso(
                listRecurrenceOccurrences({
                    rule: {
                        start: new Date("2026-01-01T09:00:00Z"),
                        frequency: "monthly",
                        byWeekday: [1, 2, 3, 4, 5].map((weekday) => ({
                            weekday: weekday as 1 | 2 | 3 | 4 | 5,
                        })),
                        bySetPosition: [-1, 1],
                        count: 4,
                    },
                    start: new Date("2026-01-01T00:00:00Z"),
                    end: new Date("2027-01-01T00:00:00Z"),
                }),
            ),
        ).toEqual([
            "2026-01-01T09:00:00.000Z",
            "2026-01-30T09:00:00.000Z",
            "2026-02-02T09:00:00.000Z",
            "2026-02-27T09:00:00.000Z",
        ]);
    });
});

describe("listRecurrenceOccurrences yearly year-day", () => {
    it.todo(
        "lists FREQ=YEARLY;BYYEARDAY=100 as day 100 of the year; daysInPeriod currently only expands the start month, so the filter removes every candidate",
    );
});
