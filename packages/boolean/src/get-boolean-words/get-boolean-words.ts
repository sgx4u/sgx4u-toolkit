import {
    defaultFalsyTokens,
    defaultTruthyTokens,
} from "../constants/default-tokens.constants.js";
import { localeWordsByLanguage } from "../data/locale-words.data.js";
import { formatExpectedError } from "@sgx4u/internal";

import { languageSubtag } from "../utils/language-subtag.util.js";
import type {
    BooleanWordCategoryType,
    BooleanWordsType,
    GetBooleanWordsInputType,
} from "./get-boolean-words.type.js";

const booleanWordCategories = ["truthy", "falsy", "all"] as const;

/**
 * Returns a new copy of the built-in boolean vocabulary.
 *
 * English tokens come first. A known locale then appends its yes/no words,
 * skipping spellings already present. `en` therefore returns the full
 * English token lists, not only yes and no. An unknown language returns
 * the English lists alone. `category` clears the side that was not asked
 * for. The stored table is not mutated.
 *
 * @throws {@link TypeError} When `input` is not an object, `locale` is not a string, or `category` is not `"truthy"`, `"falsy"`, or `"all"`.
 * @example
 * getBooleanWords({ locale: "fr", category: "truthy" }).truthy.at(-1); // "oui"
 */
export function getBooleanWords(
    input?: GetBooleanWordsInputType,
): BooleanWordsType {
    assertWordInput(input);

    const locale = readWordLocale(input?.locale);
    const category = readCategory(input?.category);
    const words = wordsForLocale(locale);

    if (category === "truthy") return { truthy: words.truthy, falsy: [] };
    if (category === "falsy") return { truthy: [], falsy: words.falsy };
    return words;
}

/** @throws {@link TypeError} When `input` is not a non-array object. */
function assertWordInput(
    input: GetBooleanWordsInputType | undefined,
): asserts input is GetBooleanWordsInputType | undefined {
    if (input === undefined) return;
    if (typeof input !== "object" || input === null || Array.isArray(input)) {
        throw new TypeError(
            formatExpectedError("getBooleanWords", "input", "an object", input),
        );
    }
}

/**
 * @returns `"en"` when omitted.
 * @throws {@link TypeError} When `locale` is not a string.
 */
function readWordLocale(locale: unknown): string {
    if (locale === undefined) return "en";
    if (typeof locale !== "string") {
        throw new TypeError(
            formatExpectedError(
                "getBooleanWords",
                "locale",
                "a string",
                locale,
            ),
        );
    }

    return locale;
}

/**
 * @returns `"all"` when omitted.
 * @throws {@link TypeError} When `category` is not a known value.
 */
function readCategory(category: unknown): BooleanWordCategoryType {
    if (category === undefined) return "all";
    if (category === "truthy" || category === "falsy" || category === "all") {
        return category;
    }

    throw new TypeError(
        formatExpectedError(
            "getBooleanWords",
            "category",
            `one of ${booleanWordCategories
                .map((name) => JSON.stringify(name))
                .join(", ")}`,
            category,
        ),
    );
}

/** @returns New arrays. English tokens come before locale yes/no words. */
function wordsForLocale(locale: string): BooleanWordsType {
    const entry = localeWordsByLanguage[languageSubtag(locale)];
    return {
        truthy: uniqueStrings([
            ...defaultTruthyTokens,
            ...(entry?.truthy ?? []),
        ]),
        falsy: uniqueStrings([...defaultFalsyTokens, ...(entry?.falsy ?? [])]),
    };
}

/**
 * Copies `words` without repeating a string that already appeared.
 *
 * The first spelling wins. The input array is left unchanged.
 */
function uniqueStrings(words: readonly string[]): string[] {
    return [...new Set(words)];
}
