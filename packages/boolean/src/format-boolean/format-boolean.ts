import { englishStyleWords } from "../constants/format-styles.constants.js";
import { localeWordsByLanguage } from "../data/locale-words.data.js";
import { resolveFormatOptions } from "../utils/resolve-format-options.util.js";
import { formatExpectedError } from "@sgx4u/internal";

import { languageSubtag } from "../utils/language-subtag.util.js";
import type {
    BooleanCapitalizationType,
    BooleanFormatStyleType,
    FormatBooleanInputType,
} from "./format-boolean.type.js";

/**
 * Turns a primitive boolean into a word.
 *
 * `value` must already be a boolean. Strings are not parsed. `null` and
 * other values return `undefined`. `yes-no` and `y-n` use the locale's
 * primary yes/no word when that language is known and is not English. For
 * `y-n` outside English that primary word is used in full. The other styles
 * ignore `locale` when choosing the word. Capitalization still uses
 * `toLocaleUpperCase(locale)`. `"1-0"` has no letters, so capitalization
 * leaves it unchanged. The call takes one flat object.
 *
 * @throws {@link TypeError} When `input` is not an object, `style` or `capitalization` is not a known value, or `locale` is not a string.
 * @example
 * formatBoolean({ value: true, style: "yes-no", capitalization: "sentence" }); // "Yes"
 */
export function formatBoolean(
    input: FormatBooleanInputType,
): string | undefined {
    if (typeof input !== "object" || input === null || Array.isArray(input)) {
        throw new TypeError(
            formatExpectedError("formatBoolean", "input", "an object", input),
        );
    }

    const resolved = resolveFormatOptions({
        style: input.style,
        locale: input.locale,
        capitalization: input.capitalization,
        functionName: "formatBoolean",
        stylePath: "style",
        localePath: "locale",
        capitalizationPath: "capitalization",
    });
    if (typeof input.value !== "boolean") return undefined;

    const [truthyWord, falsyWord] = wordsForStyle({
        style: resolved.style,
        locale: resolved.locale,
    });
    const word = input.value ? truthyWord : falsyWord;

    return applyCapitalization({
        word,
        capitalization: resolved.capitalization,
        locale: resolved.locale,
    });
}

/**
 * Selects the lowercase spelling before capitalization.
 *
 * @param locale - BCP 47 tag. Unknown languages keep the English spelling.
 * @returns The truthy word and the falsy word.
 */
function wordsForStyle({
    style,
    locale,
}: {
    style: BooleanFormatStyleType;
    locale: string;
}): readonly [string, string] {
    if (style === "yes-no" || style === "y-n") {
        const language = languageSubtag(locale);

        if (language !== "en") {
            const entry = localeWordsByLanguage[language];
            const truthyWord = entry?.truthy[0];
            const falsyWord = entry?.falsy[0];

            if (truthyWord !== undefined && falsyWord !== undefined) {
                return [truthyWord, falsyWord];
            }
        }
    }

    return englishStyleWords[style];
}

/**
 * Applies `capitalization` without lowercasing a script that has no case.
 *
 * @param locale - Passed to locale uppercasing. An unusable tag uses `toUpperCase()`.
 */
function applyCapitalization({
    word,
    capitalization,
    locale,
}: {
    word: string;
    capitalization: BooleanCapitalizationType;
    locale: string;
}): string {
    if (capitalization === "lower") return word;
    if (capitalization === "upper") {
        return localeUpperCase({ text: word, locale });
    }

    return word.replace(/^./su, (firstCharacter) =>
        localeUpperCase({ text: firstCharacter, locale }),
    );
}

/**
 * `toLocaleUpperCase` throws `RangeError` when `locale` is structurally
 * invalid, such as `""` or `fr_FR`. That tag is ordinary data, so the
 * result falls back to `toUpperCase()`.
 */
function localeUpperCase({
    text,
    locale,
}: {
    text: string;
    locale: string;
}): string {
    try {
        return text.toLocaleUpperCase(locale);
    } catch {
        return text.toUpperCase();
    }
}
