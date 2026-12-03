import { formatExpectedError } from "@sgx4u/internal";
import type { CurrencyDisplayType } from "../types/format-display.type.js";
import type { UnitDisplayType } from "../types/format-display.type.js";
import type { NumberFormatFieldsType } from "../types/number-format-fields.type.js";
import { assertRoundingMode } from "./round-decimal.util.js";
import {
    assertCurrency,
    assertLocale,
    assertNumberingSystem,
    assertUnit,
    getNumberFormatter,
    getPluralRules,
    languageOf,
} from "./intl-locale.util.js";

/** Fields a formatter may receive in addition to the shared number fields. */
export type FormatRequestType = NumberFormatFieldsType & {
    style?: "decimal" | "percent" | "currency" | "unit";
    currency?: string;
    currencyDisplay?: CurrencyDisplayType;
    currencySign?: "standard" | "accounting";
    unit?: string;
    unitDisplay?: UnitDisplayType;
};

/**
 * Formats a finite number. Non-finite values return `undefined`.
 *
 * Invalid locale, currency, unit, numbering system, or rounding mode throws
 * `RangeError`.
 */
export function formatFiniteNumber({
    value,
    request = {},
    functionName,
}: {
    value: number;
    request?: FormatRequestType | undefined;
    functionName: string;
}): string | undefined {
    if (!Number.isFinite(value)) return undefined;

    return formatNumberText({ value, request, functionName });
}

/** Returns the parts `Intl` would use to format `value`. */
export function formatFiniteParts({
    value,
    request = {},
    functionName,
}: {
    value: number;
    request?: FormatRequestType | undefined;
    functionName: string;
}): Intl.NumberFormatPart[] | undefined {
    if (!Number.isFinite(value)) return undefined;

    return formatterFor({ request, functionName }).formatToParts(value);
}

/**
 * Formats a range. Uses `formatRange` when the runtime provides it, and an
 * en dash between two formatted endpoints otherwise.
 */
export function formatFiniteRange({
    start,
    end,
    request = {},
    functionName,
}: {
    start: number;
    end: number;
    request?: FormatRequestType | undefined;
    functionName: string;
}): string | undefined {
    if (!Number.isFinite(start) || !Number.isFinite(end)) return undefined;

    const formatter = formatterFor({ request, functionName });
    if (typeof formatter.formatRange === "function") {
        return formatter.formatRange(start, end);
    }
    return `${formatter.format(start)}\u2013${formatter.format(end)}`;
}

/** Currency symbol, code, or name for `currency`. */
export function currencySymbolText({
    currency,
    locale,
    currencyDisplay,
    functionName,
}: {
    currency: string;
    locale: string | readonly string[] | undefined;
    currencyDisplay: CurrencyDisplayType;
    functionName: string;
}): string | undefined {
    if (locale !== undefined) {
        assertLocale({ locale, functionName });
    }

    assertCurrency({ currency, locale, functionName });
    const part = getNumberFormatter({
        locale,
        options: {
            style: "currency",
            currency,
            currencyDisplay,
        },
    })
        .formatToParts(0)
        .find((entry) => entry.type === "currency");
    return part?.value;
}

/**
 * Ordinal text for the integer part of `value`.
 *
 * English uses `st`, `nd`, `rd`, and `th`. French uses `er` and `e`.
 * German uses a trailing period. Other languages return the formatted integer.
 */
export function formatOrdinalText({
    value,
    locale,
    functionName,
}: {
    value: number;
    locale?: string | readonly string[] | undefined;
    functionName: string;
}): string | undefined {
    if (!Number.isFinite(value)) return undefined;
    if (locale !== undefined) {
        assertLocale({ locale, functionName });
    }

    const integer = Math.trunc(value);
    const formatted = formatNumberText({
        value: integer,
        request: {
            maximumFractionDigits: 0,
            useGrouping: false,
            ...(locale === undefined ? {} : { locale }),
        },
        functionName,
    });
    const language = languageOf(locale);
    if (language === "en") {
        const category = getPluralRules({ locale, type: "ordinal" }).select(
            Math.abs(integer),
        );
        const suffix =
            category === "one"
                ? "st"
                : category === "two"
                  ? "nd"
                  : category === "few"
                    ? "rd"
                    : "th";

        return `${formatted}${suffix}`;
    }

    if (language === "fr") {
        const category = getPluralRules({ locale, type: "ordinal" }).select(
            Math.abs(integer),
        );

        return category === "one" ? `${formatted}er` : `${formatted}e`;
    }

    if (language === "de") return `${formatted}.`;

    return formatted;
}

/** Formats a number that is already known to be finite. */
export function formatNumberText({
    value,
    request = {},
    functionName,
}: {
    value: number;
    request?: FormatRequestType | undefined;
    functionName: string;
}): string {
    return formatterFor({ request, functionName }).format(value);
}

function formatterFor({
    request,
    functionName,
}: {
    request: FormatRequestType;
    functionName: string;
}): Intl.NumberFormat {
    if (request.locale !== undefined) {
        assertLocale({ locale: request.locale, functionName });
    }

    if (request.numberingSystem !== undefined) {
        assertNumberingSystem({
            numberingSystem: request.numberingSystem,
            functionName,
        });
    }

    if (request.roundingMode !== undefined) {
        assertRoundingMode({
            mode: request.roundingMode,
            argumentName: "roundingMode",
            functionName,
        });
    }

    if (request.style === "currency") {
        if (request.currency === undefined) {
            throw new RangeError(
                formatExpectedError(
                    functionName,
                    "currency",
                    "a currency code",
                    undefined,
                ),
            );
        }

        assertCurrency({
            currency: request.currency,
            locale: request.locale,
            functionName,
        });
    }

    if (request.style === "unit") {
        if (request.unit === undefined) {
            throw new RangeError(
                formatExpectedError(functionName, "unit", "a unit", undefined),
            );
        }

        assertUnit({
            unit: request.unit,
            locale: request.locale,
            functionName,
        });
    }

    return getNumberFormatter({
        locale: request.locale,
        options: intlOptions(request),
    });
}

function intlOptions(request: FormatRequestType): Intl.NumberFormatOptions {
    const options: Intl.NumberFormatOptions = {};
    if (request.style !== undefined) {
        options.style = request.style;
    }

    if (request.currency !== undefined) {
        options.currency = request.currency;
    }

    if (request.currencyDisplay !== undefined) {
        options.currencyDisplay = request.currencyDisplay;
    }

    if (request.currencySign !== undefined) {
        options.currencySign = request.currencySign;
    }

    if (request.unit !== undefined) {
        options.unit = request.unit;
    }

    if (request.unitDisplay !== undefined) {
        options.unitDisplay = request.unitDisplay;
    }

    if (request.minimumFractionDigits !== undefined) {
        options.minimumFractionDigits = request.minimumFractionDigits;
    }

    if (request.maximumFractionDigits !== undefined) {
        options.maximumFractionDigits = request.maximumFractionDigits;
    }

    if (request.minimumSignificantDigits !== undefined) {
        options.minimumSignificantDigits = request.minimumSignificantDigits;
    }

    if (request.maximumSignificantDigits !== undefined) {
        options.maximumSignificantDigits = request.maximumSignificantDigits;
    }

    if (request.useGrouping !== undefined) {
        options.useGrouping = request.useGrouping;
    }

    if (request.numberingSystem !== undefined) {
        options.numberingSystem = request.numberingSystem;
    }

    if (request.roundingMode !== undefined) {
        options.roundingMode = request.roundingMode;
    }

    if (request.signDisplay !== undefined) {
        options.signDisplay = request.signDisplay;
    }

    if (request.trailingZeroDisplay !== undefined) {
        options.trailingZeroDisplay = request.trailingZeroDisplay;
    }

    if (request.notation !== undefined) {
        options.notation = request.notation;
    }

    if (request.compactDisplay !== undefined) {
        options.compactDisplay = request.compactDisplay;
    }

    return options;
}
