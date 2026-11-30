import { assertString } from "../../utils/read-guard-options.util.js";
import { isHighlyRestrictive } from "../utils/resolve-scripts.util.js";

/**
 * Reports whether `text` mixes scripts beyond the UTS #39 highly restrictive sets.
 *
 * Latin with Han, Hiragana, and Katakana is not mixed. Latin with Han and
 * Bopomofo is not mixed. Latin with Han and Hangul is not mixed. Any other
 * mix of two scripts is mixed. Common and Inherited characters are ignored.
 *
 * @throws {TypeError} When `text` is not a string.
 * @example
 * isMixedScript("paypal"); // false
 */
export function isMixedScript(text: string): boolean {
    assertString(text, "text", "isMixedScript");
    return !isHighlyRestrictive(text);
}
