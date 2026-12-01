import { slugifyTransliterated } from "../slugify-transliterated/slugify-transliterated.js";
import type { SlugifyTransliteratedOptionsType } from "../slugify-transliterated/slugify-transliterated.type.js";
import { transliterate } from "../transliterate-text/transliterate.js";
import type { TransliterateOptionsType } from "../transliterate-text/transliterate.type.js";
import type { StringConfigType } from "../types/string-config.type.js";
import {
    isOptionsRecord,
    readBoolean,
    readOptionalString,
} from "../utils/assertions.util.js";
import { formatExpectedError } from "@sgx4u/internal";

import type { LocaleArgumentType } from "../utils/locale.util.js";
import { readLocale } from "../utils/locale.util.js";
import type { TransliterateToolkitType } from "./create-transliterate.type.js";

export type {
    StringConfigType,
    TransliterateToolkitType,
} from "./create-transliterate.type.js";

const stringConfigKeys = new Set<string>([
    "locale",
    "unit",
    "keepConsecutiveUppercase",
    "mergeAmbiguousCharacters",
    "titleCaseStyle",
    "smallWords",
    "slugifySeparator",
    "slugifyLowerCase",
    "truncationOmission",
    "truncationLocation",
    "maskCharacter",
    "unmaskedStartLength",
    "unmaskedEndLength",
    "collatorSensitivity",
    "numericCollation",
    "normalizeForm",
    "wordsPerMinute",
    "templatePattern",
]);

/** Bound slug settings. */
type BoundSlugType = {
    /** Locale from the config, or `undefined` for the plain map. */
    locale: LocaleArgumentType | undefined;
    /** Separator from `slugifySeparator`. */
    separator: string;
    /** Lowercase flag from `slugifyLowerCase`. */
    lowerCase: boolean;
};

/**
 * Returns transliterate and slug functions bound to `config`.
 *
 * `locale`, `slugifySeparator`, and `slugifyLowerCase` become the defaults.
 * A later call can override them. Other known {@link StringConfigType} keys are
 * accepted and ignored so one config object can be shared. Any key that is
 * not on {@link StringConfigType} throws `RangeError`. Two instances do not
 * share mutable state.
 *
 * @param config - Defaults for locale and slugify. Omitted means `-` and lowercase.
 * @throws {@link TypeError} When `config` is not an object or a used option has the wrong type.
 * @throws {@link RangeError} When a key is unknown or `locale` is empty.
 */
export function createTransliterate(
    config: StringConfigType = {},
): TransliterateToolkitType {
    if (!isOptionsRecord(config)) {
        throw new TypeError(
            formatExpectedError(
                "createTransliterate",
                "config",
                "an object",
                config,
            ),
        );
    }

    for (const key of Object.keys(config)) {
        if (!stringConfigKeys.has(key)) {
            throw new RangeError(
                `createTransliterate: expected "config" not to contain the unknown key ${JSON.stringify(key)}.`,
            );
        }
    }

    const bound: BoundSlugType = {
        locale: readLocale({
            value: config.locale,
            functionName: "createTransliterate",
        }),
        separator:
            readOptionalString({
                name: "slugifySeparator",
                value: config.slugifySeparator,
                functionName: "createTransliterate",
            }) ?? "-",
        lowerCase: readBoolean({
            name: "slugifyLowerCase",
            value: config.slugifyLowerCase,
            fallback: true,
            functionName: "createTransliterate",
        }),
    };
    const toolkit: TransliterateToolkitType = {
        transliterate(valueOrOptions: unknown): string | undefined {
            return transliterateBound({
                valueOrOptions,
                boundLocale: bound.locale,
            });
        },
        slugifyTransliterated(valueOrOptions: unknown): string | undefined {
            return slugifyBound({ valueOrOptions, bound });
        },
    };
    return toolkit;
}

/**
 * Applies the bound locale unless the call passes its own.
 *
 * @param boundLocale - Locale from the config.
 * @returns The mapped text, or `undefined` when the text is not a string.
 */
function transliterateBound({
    valueOrOptions,
    boundLocale,
}: {
    valueOrOptions: unknown;
    boundLocale: LocaleArgumentType | undefined;
}): string | undefined {
    if (typeof valueOrOptions === "string") {
        return transliterate(
            withLocale({ value: valueOrOptions, locale: boundLocale }),
        );
    }

    if (!isOptionsRecord(valueOrOptions)) {
        return transliterate(valueOrOptions as string);
    }

    const locale = Object.hasOwn(valueOrOptions, "locale")
        ? readLocale({
              value: valueOrOptions.locale,
              functionName: "createTransliterate",
          })
        : boundLocale;
    if (typeof valueOrOptions.value !== "string") return undefined;

    return transliterate(withLocale({ value: valueOrOptions.value, locale }));
}

/**
 * Applies the bound slug settings unless the call overrides them.
 *
 * @param bound - Separator, lowercase, and locale from the config.
 * @returns The slug, or `undefined` when the text is not a string.
 */
function slugifyBound({
    valueOrOptions,
    bound,
}: {
    valueOrOptions: unknown;
    bound: BoundSlugType;
}): string | undefined {
    if (typeof valueOrOptions === "string") {
        return slugifyTransliterated(
            slugOptions({ value: valueOrOptions, bound }),
        );
    }

    if (!isOptionsRecord(valueOrOptions)) {
        return slugifyTransliterated(valueOrOptions as string);
    }

    const locale = Object.hasOwn(valueOrOptions, "locale")
        ? readLocale({
              value: valueOrOptions.locale,
              functionName: "createTransliterate",
          })
        : bound.locale;
    const separator = Object.hasOwn(valueOrOptions, "separator")
        ? (readOptionalString({
              name: "separator",
              value: valueOrOptions.separator,
              functionName: "createTransliterate",
          }) ?? "")
        : bound.separator;
    const lowerCase = Object.hasOwn(valueOrOptions, "lowerCase")
        ? readBoolean({
              name: "lowerCase",
              value: valueOrOptions.lowerCase,
              fallback: bound.lowerCase,
              functionName: "createTransliterate",
          })
        : bound.lowerCase;
    if (typeof valueOrOptions.value !== "string") return undefined;

    return slugifyTransliterated(
        slugOptions({
            value: valueOrOptions.value,
            bound: { locale, separator, lowerCase },
        }),
    );
}

/**
 * Builds transliterate options, omitting an undefined locale.
 *
 * @param locale - The locale to apply, or `undefined`.
 */
function withLocale({
    value,
    locale,
}: {
    value: string;
    locale: LocaleArgumentType | undefined;
}): TransliterateOptionsType {
    if (locale === undefined) return { value };

    return { value, locale };
}

/**
 * Builds slug options, omitting an undefined locale.
 *
 * @param bound - Separator, lowercase, and locale.
 */
function slugOptions({
    value,
    bound,
}: {
    value: string;
    bound: BoundSlugType;
}): SlugifyTransliteratedOptionsType {
    const options: SlugifyTransliteratedOptionsType = {
        value,
        separator: bound.separator,
        lowerCase: bound.lowerCase,
    };
    if (bound.locale !== undefined) {
        options.locale = bound.locale;
    }

    return options;
}
