import { localeForIntl, type LocaleArgumentType } from "./locale.util.js";

type SegmenterGranularityType = "grapheme" | "word" | "sentence";

let segmenterCache: Map<string, Intl.Segmenter> | undefined;
let collatorCache: Map<string, Intl.Collator> | undefined;
let pluralRulesCache: Map<string, Intl.PluralRules> | undefined;
let listFormatCache: Map<string, Intl.ListFormat> | undefined;
let numberFormatCache: Map<string, Intl.NumberFormat> | undefined;

/**
 * Stable cache key for a locale argument.
 *
 * @param locale - Locale already validated, or `undefined` for the runtime default.
 */
function localeKey(locale: LocaleArgumentType | undefined): string {
    if (locale === undefined) return "*";
    if (typeof locale === "string") return locale;

    return locale.join("\u0000");
}

/**
 * Returns a segmenter for `granularity` and `locale`, creating it on first use.
 *
 * The cache is the only segmenter cache in this package. It is not filled
 * while the module loads.
 *
 * @param granularity - `"grapheme"`, `"word"`, or `"sentence"`.
 * @param locale - Locale passed through to `Intl.Segmenter`.
 */
export function getSegmenter({
    granularity,
    locale,
}: {
    granularity: SegmenterGranularityType;
    locale?: LocaleArgumentType | undefined;
}): Intl.Segmenter {
    const key = `${granularity}\u0000${localeKey(locale)}`;
    const cache = (segmenterCache ??= new Map());
    const cached = cache.get(key);
    if (cached !== undefined) return cached;

    const created = new Intl.Segmenter(localeForIntl(locale), { granularity });
    cache.set(key, created);
    return created;
}

/**
 * Returns a collator, creating it on first use.
 *
 * @param locale - Locale passed through to `Intl.Collator`.
 * @param sensitivity - Collator sensitivity.
 * @param numeric - When `true`, digit runs compare by numeric value.
 */
export function getCollator({
    locale,
    sensitivity,
    numeric,
}: {
    locale: LocaleArgumentType | undefined;
    sensitivity: NonNullable<Intl.CollatorOptions["sensitivity"]>;
    numeric: boolean;
}): Intl.Collator {
    const key = `${localeKey(locale)}\u0000${sensitivity}\u0000${numeric ? "1" : "0"}`;
    const cache = (collatorCache ??= new Map());
    const cached = cache.get(key);
    if (cached !== undefined) return cached;

    const created = new Intl.Collator(localeForIntl(locale), {
        sensitivity,
        numeric,
    });
    cache.set(key, created);
    return created;
}

/**
 * Returns plural rules, creating them on first use.
 *
 * @param locale - Locale passed through to `Intl.PluralRules`.
 * @param type - `"cardinal"` or `"ordinal"`.
 */
export function getPluralRules({
    locale,
    type,
}: {
    locale: LocaleArgumentType | undefined;
    type: "cardinal" | "ordinal";
}): Intl.PluralRules {
    const key = `${localeKey(locale)}\u0000${type}`;
    const cache = (pluralRulesCache ??= new Map());
    const cached = cache.get(key);
    if (cached !== undefined) return cached;

    const created = new Intl.PluralRules(localeForIntl(locale), { type });
    cache.set(key, created);
    return created;
}

/**
 * Returns a list formatter, creating it on first use.
 *
 * @param locale - Locale passed through to `Intl.ListFormat`.
 * @param type - List type.
 * @param style - List style.
 */
export function getListFormat({
    locale,
    type,
    style,
}: {
    locale: LocaleArgumentType | undefined;
    type: "conjunction" | "disjunction" | "unit";
    style: "long" | "short" | "narrow";
}): Intl.ListFormat {
    const key = `${localeKey(locale)}\u0000${type}\u0000${style}`;
    const cache = (listFormatCache ??= new Map());
    const cached = cache.get(key);
    if (cached !== undefined) return cached;

    const created = new Intl.ListFormat(localeForIntl(locale), { type, style });
    cache.set(key, created);
    return created;
}

/**
 * Returns a number formatter, creating it on first use.
 *
 * @param locale - Locale passed through to `Intl.NumberFormat`.
 */
export function getNumberFormat(
    locale: LocaleArgumentType | undefined,
): Intl.NumberFormat {
    const key = localeKey(locale);
    const cache = (numberFormatCache ??= new Map());
    const cached = cache.get(key);
    if (cached !== undefined) return cached;

    const created = new Intl.NumberFormat(localeForIntl(locale));
    cache.set(key, created);
    return created;
}
