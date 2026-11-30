import { englishArticle, readEnglishLocale } from "../utils/inflection.util.js";
import { readStringCall } from "../utils/read-call.util.js";
import type { GetIndefiniteArticleOptionsType } from "./get-indefinite-article.type.js";

/**
 * Returns the English indefinite article for a word.
 *
 * The choice follows pronunciation. `honour` takes `an` because the `h` is
 * silent. `unicorn` takes `a` because it starts with a "you" sound. `8`
 * takes `an`. `FBI` takes `an` because the letter name starts with a vowel
 * sound. The input is not changed.
 *
 * @throws {@link TypeError} When `locale` is present and is not a string or a list of strings.
 * @throws {@link RangeError} When `locale` is not English.
 * @example
 * getIndefiniteArticle("honour"); // "an"
 */
export function getIndefiniteArticle(value: string): string;
/**
 * @param options - The word and an optional English locale.
 * @returns `"a"` or `"an"`, or `undefined` when `value` is not a string.
 * @throws {@link RangeError} When `locale` is not English.
 * @throws {@link TypeError} When `locale` is present and is not a string or a list of strings.
 */
export function getIndefiniteArticle(
    options: GetIndefiniteArticleOptionsType,
): string | undefined;
/** @returns The article, or `undefined` when the text is not a string. */
export function getIndefiniteArticle(
    valueOrOptions: unknown,
): string | undefined {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: readIndefiniteArticleOptions,
    });
    if (resolved === undefined) return undefined;

    return englishArticle(resolved.value);
}

/**
 * @param record - The options object, or an empty object for a bare string.
 * @returns The checked locale. The article itself does not take a locale argument.
 */
function readIndefiniteArticleOptions(record: Record<string, unknown>): {
    locale: ReturnType<typeof readEnglishLocale>;
} {
    return {
        locale: readEnglishLocale({
            value: record.locale,
            functionName: "getIndefiniteArticle",
        }),
    };
}
