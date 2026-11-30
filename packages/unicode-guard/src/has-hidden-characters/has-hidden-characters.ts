import { guardTextWithName } from "../guard-text/guard-text.js";
import type { GuardTextOptions } from "../guard-text/guard-text.type.js";
import { assertOptionsObject } from "../utils/read-guard-options.util.js";
import type { HasHiddenCharactersOptions } from "./has-hidden-characters.type.js";

/**
 * Reports whether `text` contains a hidden character.
 *
 * @throws {TypeError} When `text` is not a string, or an option has the wrong type.
 * @example
 * hasHiddenCharacters("a\u200Bb"); // true
 */
export function hasHiddenCharacters(
    text: string,
    options?: HasHiddenCharactersOptions,
): boolean {
    if (options !== undefined) {
        assertOptionsObject(options, "options", "hasHiddenCharacters");
    }
    const guardOptions: GuardTextOptions = { mode: "detect" };
    if (options?.keep !== undefined) guardOptions.keep = options.keep;
    return (
        guardTextWithName(text, guardOptions, "hasHiddenCharacters").removed
            .length > 0
    );
}
