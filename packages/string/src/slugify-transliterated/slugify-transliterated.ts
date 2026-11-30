import { transliterateText } from "../transliterate-text/transliterate.js";
import { readBoolean, readOptionalString } from "../utils/assertions.util.js";
import type { LocaleArgumentType } from "../utils/locale.util.js";
import { readLocale } from "../utils/locale.util.js";
import { readStringCall } from "../utils/read-call.util.js";
import type { SlugifyTransliteratedOptionsType } from "./slugify-transliterated.type.js";

export type { SlugifyTransliteratedOptionsType } from "./slugify-transliterated.type.js";

const letterOrDigitExpression = /^[\p{L}\p{N}]$/u;

/** Slug options after defaults are applied. */
type SlugOptionsType = {
    /** Locale for transliteration and lowercase. */
    locale: LocaleArgumentType | undefined;
    /** Separator between runs. */
    separator: string;
    lowerCase: boolean;
};

/**
 * Builds a slug from the transliteration of `value`.
 *
 * The text is transliterated, then optionally lowercased. Each run of
 * characters that are not letters or digits becomes one `separator`.
 * Separators are removed from both ends. The default separator is `-`
 * and the default is lowercase, so `Hello, World!` becomes `hello-world`.
 * A non-string returns `undefined`. The input is not changed.
 *
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When `locale` is empty.
 */
export function slugifyTransliterated(value: string): string | undefined;
/** @returns The slug, or `undefined` when `value` is not a string. */
export function slugifyTransliterated(
    options: SlugifyTransliteratedOptionsType,
): string | undefined;
/** @returns The slug, or `undefined` when `value` is not a string. */
export function slugifyTransliterated(
    valueOrOptions: unknown,
): string | undefined {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: readSlugOptions,
    });
    if (resolved === undefined) return undefined;

    return slugifyText({
        value: resolved.value,
        locale: resolved.options.locale,
        separator: resolved.options.separator,
        lowerCase: resolved.options.lowerCase,
    });
}

/**
 * Reads slug options and applies the defaults.
 *
 * @param record - The flat options object, or an empty object for a bare string.
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When `locale` is empty.
 */
function readSlugOptions(record: Record<string, unknown>): SlugOptionsType {
    const separator = readOptionalString({
        name: "separator",
        value: record.separator,
        functionName: "slugifyTransliterated",
    });

    return {
        locale: readLocale({
            value: record.locale,
            functionName: "slugifyTransliterated",
        }),
        separator: separator ?? "-",
        lowerCase: readBoolean({
            name: "lowerCase",
            value: record.lowerCase,
            fallback: true,
            functionName: "slugifyTransliterated",
        }),
    };
}

/**
 * Transliterates `value` and joins the letter and digit runs.
 *
 * @param locale - Locale for transliteration and lowercase.
 * @param separator - Text placed between runs.
 * @param lowerCase - Whether to lowercase after transliteration.
 */
function slugifyText({
    value,
    locale,
    separator,
    lowerCase,
}: {
    value: string;
    locale: LocaleArgumentType | undefined;
    separator: string;
    lowerCase: boolean;
}): string {
    const transliterated = transliterateText({ value, locale });
    const cased = lowerCase
        ? lowercase({ value: transliterated, locale })
        : transliterated;
    const runs: string[] = [];
    let current = "";
    for (const character of cased) {
        if (letterOrDigitExpression.test(character)) {
            current += character;
            continue;
        }

        if (current.length > 0) {
            runs.push(current);
            current = "";
        }
    }

    if (current.length > 0) {
        runs.push(current);
    }

    return runs.join(separator);
}

/**
 * Lowercases `value` in `locale`.
 *
 * A missing locale uses English so Turkish `i` does not change shape
 * unless the caller asked for that locale.
 *
 * @param value - Text that has already been transliterated.
 * @param locale - The caller's locale, or `undefined`.
 */
function lowercase({
    value,
    locale,
}: {
    value: string;
    locale: LocaleArgumentType | undefined;
}): string {
    if (locale === undefined) return value.toLocaleLowerCase("en");
    if (typeof locale === "string") return value.toLocaleLowerCase(locale);

    return value.toLocaleLowerCase([...locale]);
}
