import { describe, expect, it } from "vitest";
import { createNumber, formatCurrency, roundNumber } from "../index.js";

describe("createNumber", () => {
    it("binds defaults and keeps instances separate", () => {
        const india = createNumber({
            locale: "en-IN",
            currency: "INR",
            roundingMode: "halfEven",
        });
        const unitedStates = createNumber({
            locale: "en-US",
            currency: "USD",
            roundingMode: "halfExpand",
        });

        expect(india.formatCurrency({ value: 1 })).toBe(
            formatCurrency({ value: 1, locale: "en-IN", currency: "INR" }),
        );
        expect(unitedStates.formatCurrency({ value: 1 })).toContain("$");
        expect(india.roundNumber({ value: 2.5 })).toBe(2);
        expect(unitedStates.roundNumber({ value: 2.5 })).toBe(3);
        expect(roundNumber({ value: 1.5 })).toBe(2);
        expect(Object.isFrozen(india)).toBe(true);
    });

    it("lets a call override the bound currency and rejects invalid config", () => {
        const numbers = createNumber({ currency: "USD", locale: "en-US" });
        expect(
            numbers.formatCurrency({
                value: 1,
                currency: "EUR",
                locale: "de-DE",
            }),
        ).toContain("€");
        expect(() => createNumber({ locale: "en-" })).toThrow(RangeError);
        expect(() => createNumber({ currency: "US" })).toThrow(RangeError);
        expect(() =>
            createNumber({ roundingMode: "bank" as "halfEven" }),
        ).toThrow(RangeError);
        expect(() =>
            createNumber({ random: "nope" as unknown as () => number }),
        ).toThrow(TypeError);
    });

    it("requires currency when the instance was not given one", () => {
        const numbers = createNumber({ locale: "en-US" });
        const formatCurrency = numbers.formatCurrency as (parameters: {
            value: number;
        }) => string | undefined;
        expect(() => formatCurrency({ value: 1 })).toThrow(RangeError);
    });
});

describe("createNumber bound helpers", () => {
    it("computes quartiles with the bound percentile method", () => {
        const values = [1, 2, 3, 4];

        expect(
            createNumber({ percentileMethod: "linear" }).getQuartiles(values),
        ).toEqual({
            lower: 1.75,
            median: 2.5,
            upper: 3.25,
        });
        expect(createNumber({}).getQuartiles([])).toBeUndefined();
    });

    it("uses the bound currency for the currency symbol", () => {
        const number = createNumber({ locale: "en-US", currency: "USD" });

        expect(number.getCurrencySymbol({} as never)).toBe("$");
        expect(number.getCurrencySymbol({ currency: "EUR" })).toBe("€");
    });

    it("throws a RangeError for a currency symbol without any currency", () => {
        expect(() => createNumber({}).getCurrencySymbol({} as never)).toThrow(
            RangeError,
        );
    });

    it("keeps a numbering system bound on the instance", () => {
        const number = createNumber({
            locale: "en-US",
            numberingSystem: "arab",
        });

        expect(number.formatNumber({ value: 123 })).toBe("١٢٣");
    });

    it("returns a frozen configuration-independent instance", () => {
        expect(Object.isFrozen(createNumber({}))).toBe(true);
    });
});

describe("createNumber bound defaults", () => {
    it("uses the default locale for the currency symbol when none is bound", () => {
        expect(
            createNumber({ currency: "EUR" }).getCurrencySymbol({} as never),
        ).toBe("€");
    });

    it.each([
        {
            scenario: "an explicit IEC standard",
            config: { byteStandard: "IEC" as const },
            expected: 1024,
        },
        {
            scenario: "an explicit SI standard",
            config: { byteStandard: "SI" as const },
            expected: 1000,
        },
        { scenario: "no standard", config: {}, expected: 1024 },
    ])("parses a kilobyte with $scenario bound", ({ config, expected }) => {
        expect(createNumber(config).parseBytes({ value: "1 KB" })).toBe(
            expected,
        );
    });

    it("lets a per-call standard override the bound standard", () => {
        expect(
            createNumber({ byteStandard: "IEC" }).parseBytes({
                value: "1 KB",
                standard: "SI",
            }),
        ).toBe(1000);
    });

    it("ignores per-call properties that are undefined", () => {
        const number = createNumber({ roundingMode: "floor" });
        expect(
            number.roundNumber({ value: 1.9, mode: undefined as never }),
        ).toBe(1);
    });

    it("accepts every documented useGrouping setting and a function for random", () => {
        for (const useGrouping of [
            true,
            false,
            "always",
            "min2",
            "auto",
        ] as const) {
            expect(() => createNumber({ useGrouping })).not.toThrow();
        }
        expect(() => createNumber({ random: () => 0.5 })).not.toThrow();
        expect(
            createNumber({ random: () => 0 }).randomInteger({
                lower: 1,
                upper: 3,
            }),
        ).toBe(1);
    });
});

describe("createNumber with no bound locale", () => {
    it("skips bound defaults that are undefined", () => {
        expect(createNumber({}).parsePercent({ value: "50%" })).toBe(0.5);
    });
});

describe("createNumber with invalid configuration", () => {
    it.each([
        {
            scenario: "an unknown grouping mode",
            configuration: { useGrouping: "sometimes" as "auto" },
        },
        {
            scenario: "a negative absolute tolerance",
            configuration: { absoluteTolerance: -1 },
        },
        {
            scenario: "an unknown numbering system",
            configuration: { numberingSystem: "nope" },
        },
        {
            scenario: "an unknown percentile method",
            configuration: { percentileMethod: "nope" as "linear" },
        },
    ])("throws a RangeError for $scenario", ({ configuration }) => {
        expect(() => createNumber(configuration)).toThrow(RangeError);
    });
});
