import { englishStyleWords } from "../constants/format-styles.constants.js";
import { localeWordsByLanguage } from "../data/locale-words.data.js";
import type {
    BooleanCapitalizationType,
    BooleanFormatStyleType,
    FormatBooleanInputType,
} from "../types/format-options.type.js";
import { resolveFormatOptions } from "../utils/assert-format-options.util.js";
import { describeReceived } from "../utils/describe-received.util.js";
import { languageSubtag } from "../utils/language-subtag.util.js";
import { localeUpperCase } from "../utils/locale-case.util.js";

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
 * @throws {TypeError} When `input` is not an object, `style` or `capitalization` is not a known value, or `locale` is not a string.
 * @example
 * formatBoolean({ value: true, style: "yes-no", capitalization: "sentence" }); // "Yes"
 */
export function formatBoolean(
    input: FormatBooleanInputType,
): string | undefined {
    if (typeof input !== "object" || input === null || Array.isArray(input)) {
        throw new TypeError(
            `formatBoolean requires an object with value. Received ${describeReceived(input)}.`,
        );
    }

    const resolved = resolveFormatOptions({
        style: input.style,
        locale: input.locale,
        capitalization: input.capitalization,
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

    const characters = Array.from(word);
    const firstCharacter = characters[0];
    if (firstCharacter === undefined) return word;

    characters[0] = localeUpperCase({ text: firstCharacter, locale });
    return characters.join("");
}
