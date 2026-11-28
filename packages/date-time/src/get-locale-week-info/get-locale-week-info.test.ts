import { describe, expect, it } from "vitest";
import { getLocaleWeekInfo } from "../index.js";

describe("getLocaleWeekInfo", () => {
    it("reports Sunday as the first day in en-US and Monday in en-GB", () => {
        const unitedStates = getLocaleWeekInfo("en-US");
        expect(unitedStates.firstDay).toBe(7);
        expect(unitedStates.weekendDays).toEqual([6, 7]);
        expect(unitedStates.minimumDaysInFirstWeek).toBeGreaterThanOrEqual(1);
        expect(getLocaleWeekInfo("en-GB").firstDay).toBe(1);
        expect(getLocaleWeekInfo("de-DE").firstDay).toBe(1);
    });

    it("uses the runtime locale when the argument is omitted", () => {
        const runtimeLocale = new Intl.DateTimeFormat().resolvedOptions()
            .locale;

        expect(getLocaleWeekInfo()).toEqual(getLocaleWeekInfo(runtimeLocale));
    });

    it("throws when the locale tag is invalid", () => {
        expect(() => getLocaleWeekInfo("not a locale")).toThrow(RangeError);
    });
});

describe("getLocaleWeekInfo with runtime week data in other shapes", () => {
    function replaceLocaleProperty(
        name: string,
        descriptor: PropertyDescriptor,
    ): () => void {
        const original = Object.getOwnPropertyDescriptor(
            Intl.Locale.prototype,
            name,
        );
        Object.defineProperty(Intl.Locale.prototype, name, {
            ...descriptor,
            configurable: true,
        });

        return () => {
            if (original === undefined) {
                Reflect.deleteProperty(Intl.Locale.prototype, name);
            } else {
                Object.defineProperty(Intl.Locale.prototype, name, original);
            }
        };
    }

    function replaceWeekInfoProperty(info: unknown): () => void {
        const restoreMethod = replaceLocaleProperty("getWeekInfo", {
            value: undefined,
            writable: true,
        });
        const restoreProperty = replaceLocaleProperty("weekInfo", {
            get: () => info,
        });

        return () => {
            restoreProperty();
            restoreMethod();
        };
    }

    it("reads week data from a getWeekInfo method", () => {
        const restore = replaceLocaleProperty("getWeekInfo", {
            value: () => ({ firstDay: 7, weekend: [6, 7], minimalDays: 1 }),
            writable: true,
        });
        try {
            expect(getLocaleWeekInfo("en-US")).toEqual({
                firstDay: 7,
                weekendDays: [6, 7],
                minimumDaysInFirstWeek: 1,
            });
        } finally {
            restore();
        }
    });

    it.each([
        {
            scenario: "Sunday as zero",
            info: { firstDay: 0, weekend: [6, 0], minimumDays: 2 },
            expected: {
                firstDay: 7,
                weekendDays: [6, 7],
                minimumDaysInFirstWeek: 2,
            },
        },
        {
            scenario: "no minimal days",
            info: { firstDay: 1, weekend: [6, 7] },
            expected: {
                firstDay: 1,
                weekendDays: [6, 7],
                minimumDaysInFirstWeek: 4,
            },
        },
    ])("normalizes $scenario", ({ info, expected }) => {
        const restore = replaceWeekInfoProperty(info);
        try {
            expect(getLocaleWeekInfo("en-US")).toEqual(expected);
        } finally {
            restore();
        }
    });

    it.each([
        { scenario: "missing", info: undefined },
        { scenario: "without a first day", info: { weekend: [6, 7] } },
        {
            scenario: "with a weekend that is not a list",
            info: { firstDay: 1, weekend: "6,7" },
        },
        {
            scenario: "with a first day outside the week",
            info: { firstDay: 9, weekend: [6, 7] },
        },
        {
            scenario: "with a weekend day outside the week",
            info: { firstDay: 1, weekend: [6, 9] },
        },
    ])(
        "falls back to the ISO week when the week data is $scenario",
        ({ info }) => {
            const restore = replaceWeekInfoProperty(info);
            try {
                expect(getLocaleWeekInfo("en-US")).toEqual({
                    firstDay: 1,
                    weekendDays: [6, 7],
                    minimumDaysInFirstWeek: 4,
                });
            } finally {
                restore();
            }
        },
    );
});
