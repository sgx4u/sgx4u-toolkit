import {
    defaultFalsyTokens,
    defaultTruthyTokens,
} from "../constants/default-tokens.constants.js";
import { localeWordsByLanguage } from "../data/locale-words.data.js";
import { describeReceived } from "../utils/describe-received.util.js";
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
            `getBooleanWords requires an object. Received ${describeReceived(input)}.`,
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
            `locale must be a string. Received ${describeReceived(locale)}.`,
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
        `category must be one of ${booleanWordCategories
            .map((name) => JSON.stringify(name))
            .join(", ")}. Received ${describeReceived(category)}.`,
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
