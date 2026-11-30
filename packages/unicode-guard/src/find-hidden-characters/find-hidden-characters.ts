import { guardTextWithName } from "../guard-text/guard-text.js";
import type {
    GuardTextOptions,
    RemovedHiddenCharacter,
} from "../guard-text/guard-text.type.js";
import { assertOptionsObject } from "../utils/read-guard-options.util.js";
import type { FindHiddenCharactersOptions } from "./find-hidden-characters.type.js";

/**
 * Lists hidden characters without changing the text.
 *
 * @throws {TypeError} When `text` is not a string, or an option has the wrong type.
 * @example
 * findHiddenCharacters("a\u200Bb"); // [{ codePoint: 0x200b, index: 1, reason: "zero-width" }]
 */
export function findHiddenCharacters(
    text: string,
    options?: FindHiddenCharactersOptions,
): RemovedHiddenCharacter[] {
    if (options !== undefined) {
        assertOptionsObject(options, "options", "findHiddenCharacters");
    }
    const guardOptions: GuardTextOptions = { mode: "detect" };
    if (options?.keep !== undefined) guardOptions.keep = options.keep;
    return guardTextWithName(text, guardOptions, "findHiddenCharacters")
        .removed;
}
