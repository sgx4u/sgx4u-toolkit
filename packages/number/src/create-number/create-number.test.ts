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
