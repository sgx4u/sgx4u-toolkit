import type { GuardTextOptions, GuardTextResult } from "./guard-text.type.js";
import {
    assertString,
    readGuardOptions,
} from "../utils/read-guard-options.util.js";
import { scanHiddenCharacters } from "../utils/scan-hidden-characters.util.js";

/**
 * Reports hidden characters and strips, detects, or escapes them.
 *
 * @throws {TypeError} When `text` is not a string, or an option has the wrong type.
 * @example
 * guardText("a\u200Bb").text; // "ab"
 */
export function guardText(
    text: string,
    options?: GuardTextOptions,
): GuardTextResult {
    return guardTextWithName(text, options, "guardText");
}

/** Same as {@link guardText}, with the public function name written into errors. */
export function guardTextWithName(
    text: string,
    options: GuardTextOptions | undefined,
    functionName: string,
): GuardTextResult {
    assertString(text, "text", functionName);
    return scanHiddenCharacters(text, readGuardOptions(options, functionName));
}
