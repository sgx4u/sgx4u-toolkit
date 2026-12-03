import { formatExpectedError } from "@sgx4u/internal";
import type { LocaleNumberSymbolsType } from "../types/locale-number-symbols.type.js";

const formatterCache = new Map<string, Intl.NumberFormat>();
const pluralCache = new Map<string, Intl.PluralRules>();
const symbolCache = new Map<string, LocaleNumberSymbolsType>();

/**
 * Throws when `locale` is not a structurally valid locale or locale list.
 *
 * A tag `Intl.getCanonicalLocales` accepts is valid, even when formatting
 * falls back to another locale.
 */
export function assertLocale({
    locale,
    argumentName = "locale",
    functionName,
}: {
    locale: string | readonly string[];
    argumentName?: string | undefined;
    functionName: string;
}): void {
    try {
        Intl.getCanonicalLocales(localeArgument(locale));
    } catch {
        throw new RangeError(
            formatExpectedError(
                functionName,
                argumentName,
                "a valid locale",
                locale,
            ),
        );
    }
}

/** Throws when `currency` is not a currency code `Intl` accepts. */
export function assertCurrency({
    currency,
    locale,
    argumentName = "currency",
    functionName,
}: {
    currency: string;
    locale?: string | readonly string[] | undefined;
    argumentName?: string | undefined;
    functionName: string;
}): void {
    try {
        new Intl.NumberFormat(localeArgument(locale), {
            style: "currency",
            currency,
        });
    } catch {
        throw new RangeError(
            formatExpectedError(
                functionName,
                argumentName,
                "a valid currency code",
                currency,
            ),
        );
    }
}

/** Throws when `numberingSystem` is not a supported numbering system. */
export function assertNumberingSystem({
    numberingSystem,
    argumentName = "numberingSystem",
    functionName,
}: {
    numberingSystem: string;
    argumentName?: string | undefined;
    functionName: string;
}): void {
    const supported = Intl.supportedValuesOf("numberingSystem");
    if (!supported.includes(numberingSystem)) {
        throw new RangeError(
            formatExpectedError(
                functionName,
                argumentName,
                "a valid numbering system",
                numberingSystem,
            ),
        );
    }
}

/** Throws when `unit` is not a unit `Intl` can format. */
export function assertUnit({
    unit,
    locale,
    argumentName = "unit",
    functionName,
}: {
    unit: string;
    locale?: string | readonly string[] | undefined;
    argumentName?: string | undefined;
    functionName: string;
}): void {
    try {
        new Intl.NumberFormat(localeArgument(locale), { style: "unit", unit });
    } catch {
        throw new RangeError(
            formatExpectedError(
                functionName,
                argumentName,
                "a supported unit",
                unit,
            ),
        );
    }
}

/** Returns cached ordinal or cardinal plural rules for `locale`. */
export function getPluralRules({
    locale,
    type,
}: {
    locale: string | readonly string[] | undefined;
    type: "cardinal" | "ordinal";
}): Intl.PluralRules {
    const key = `${localeKey(locale)}|${type}`;
    const cached = pluralCache.get(key);
    if (cached !== undefined) return cached;

    const rules = new Intl.PluralRules(localeArgument(locale), { type });
    pluralCache.set(key, rules);
    return rules;
}

/** Characters and digits the locale uses for ordinary numbers. */
export function readLocaleSymbols(
    locale?: string | readonly string[],
): LocaleNumberSymbolsType & { digits: readonly string[] } {
    const key = localeKey(locale);
    const cached = symbolCache.get(key);
    const digits = readDigits(locale);
    if (cached !== undefined) return { ...cached, digits };

    const grouped = getNumberFormatter({
        locale,
        options: { useGrouping: true },
    });
    const parts = grouped.formatToParts(1234567.5);
    const signed = getNumberFormatter({
        locale,
        options: {
            signDisplay: "always",
        },
    }).formatToParts(1);
    const percent = getNumberFormatter({
        locale,
        options: {
            style: "percent",
        },
    }).formatToParts(0.25);
    const scientific = getNumberFormatter({
        locale,
        options: {
            notation: "scientific",
        },
    }).formatToParts(1230);
    const symbols: LocaleNumberSymbolsType = {
        decimal: partValue({ parts, type: "decimal" }) ?? ".",
        group: partValue({ parts, type: "group" }) ?? ",",
        plusSign: partValue({ parts: signed, type: "plusSign" }) ?? "+",
        minusSign:
            partValue({
                parts: getNumberFormatter({
                    locale,
                    options: { signDisplay: "always" },
                }).formatToParts(-1),
                type: "minusSign",
            }) ?? "-",
        percentSign: partValue({ parts: percent, type: "percentSign" }) ?? "%",
        infinity:
            partValue({
                parts: grouped.formatToParts(Number.POSITIVE_INFINITY),
                type: "infinity",
            }) ?? "∞",
        nan:
            partValue({
                parts: grouped.formatToParts(Number.NaN),
                type: "nan",
            }) ?? "NaN",
        exponentSeparator:
            partValue({ parts: scientific, type: "exponentSeparator" }) ?? "E",
    };
    symbolCache.set(key, symbols);
    return { ...symbols, digits };
}

/** Resolved language subtag, such as `"en"` or `"de"`. */
export function languageOf(locale?: string | readonly string[]): string {
    const resolved = getNumberFormatter({
        locale,
        options: {},
    }).resolvedOptions().locale;

    return new Intl.Locale(resolved).language;
}

function readDigits(
    locale: string | readonly string[] | undefined,
): readonly string[] {
    const digits: string[] = [];
    const formatter = getNumberFormatter({
        locale,
        options: { useGrouping: false },
    });
    for (let index = 0; index < 10; index += 1) {
        const integer = formatter
            .formatToParts(index)
            .find((part) => part.type === "integer");
        digits.push(integer?.value ?? String(index));
    }

    return digits;
}

/**
 * Returns a cached number formatter for `locale` and `options`.
 *
 * The cache is filled on first use. It is not user-visible state.
 */
export function getNumberFormatter({
    locale,
    options,
}: {
    locale: string | readonly string[] | undefined;
    options: Intl.NumberFormatOptions;
}): Intl.NumberFormat {
    const key = `${localeKey(locale)}|${stableOptionKey(options)}`;
    const cached = formatterCache.get(key);
    if (cached !== undefined) return cached;

    const formatter = new Intl.NumberFormat(localeArgument(locale), options);
    formatterCache.set(key, formatter);
    return formatter;
}

function localeKey(locale: string | readonly string[] | undefined): string {
    if (locale === undefined) return "";

    return typeof locale === "string" ? locale : locale.join("\u0000");
}

/** Copies a readonly locale list into the array shape `Intl` accepts. */
export function localeArgument(
    locale: string | readonly string[] | undefined,
): string | string[] | undefined {
    if (locale === undefined) return undefined;
    if (typeof locale === "string") return locale;

    return [...locale];
}

function partValue({
    parts,
    type,
}: {
    parts: Intl.NumberFormatPart[];
    type: string;
}): string | undefined {
    return parts.find((part) => part.type === type)?.value;
}

function stableOptionKey(options: Intl.NumberFormatOptions): string {
    const keys = Object.keys(options).sort();
    return JSON.stringify(options, keys);
}
