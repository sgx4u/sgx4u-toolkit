import { guardTextWithName } from "../guard-text/guard-text.js";
import type { GuardTextOptions } from "../guard-text/guard-text.type.js";
import { assertOptionsObject } from "../utils/read-guard-options.util.js";
import type { StripHiddenCharactersOptions } from "./strip-hidden-characters.type.js";

/**
 * Returns `text` with hidden characters removed.
 *
 * @throws {TypeError} When `text` is not a string, or an option has the wrong type.
 * @example
 * stripHiddenCharacters("a\u200Bb"); // "ab"
 */
export function stripHiddenCharacters(
    text: string,
    options?: StripHiddenCharactersOptions,
): string {
    if (options !== undefined) {
        assertOptionsObject(options, "options", "stripHiddenCharacters");
    }
    const guardOptions: GuardTextOptions = { mode: "strip" };
    if (options?.keep !== undefined) guardOptions.keep = options.keep;
    if (options?.normalize !== undefined) {
        guardOptions.normalize = options.normalize;
    }
    return guardTextWithName(text, guardOptions, "stripHiddenCharacters").text;
}
