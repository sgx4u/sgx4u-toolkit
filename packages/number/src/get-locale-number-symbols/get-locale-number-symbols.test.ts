import { describe, expect, it, vi } from "vitest";
import { getLocaleNumberSymbols } from "../index.js";

describe("getLocaleNumberSymbols", () => {
    it("covers the documented behavior", () => {
        expect(getLocaleNumberSymbols({ locale: "de-DE" }).decimal).toBe(",");
        expect(getLocaleNumberSymbols({ locale: "en-US" }).group).toBe(",");
        expect(getLocaleNumberSymbols({ locale: "ar-EG" }).decimal).toBe("٫");
        expect(() => getLocaleNumberSymbols({ locale: "en-" })).toThrow(
            RangeError,
        );
    });
});

describe("getLocaleNumberSymbols without a locale", () => {
    it("uses the default locale symbols when no locale is given", () => {
        const symbols = getLocaleNumberSymbols({});
        expect(Object.keys(symbols).sort()).toEqual([
            "decimal",
            "exponentSeparator",
            "group",
            "infinity",
            "minusSign",
            "nan",
            "percentSign",
            "plusSign",
        ]);
        expect(symbols.decimal.length).toBeGreaterThan(0);
    });
});

describe("getLocaleNumberSymbols with a locale list and a runtime without parts", () => {
    it("accepts a list of locales and uses the first supported one", () => {
        expect(
            getLocaleNumberSymbols({ locale: ["de-DE", "en-US"] }).decimal,
        ).toBe(",");
    });

    it("falls back to English symbols when the runtime reports no number parts", () => {
        const numberFormatSpy = vi
            .spyOn(Intl, "NumberFormat")
            .mockImplementation(function fakeNumberFormat() {
                return {
                    formatToParts: () => [],
                    format: () => "",
                    resolvedOptions: () => ({ locale: "en" }),
                };
            } as never);
        try {
            expect(
                getLocaleNumberSymbols({ locale: "en-AU-u-nu-latn" }),
            ).toEqual({
                decimal: ".",
                group: ",",
                plusSign: "+",
                minusSign: "-",
                percentSign: "%",
                infinity: "∞",
                nan: "NaN",
                exponentSeparator: "E",
            });
        } finally {
            numberFormatSpy.mockRestore();
        }
    });
});
