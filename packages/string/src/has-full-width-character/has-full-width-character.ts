import { containsFullWidth } from "../utils/display-width.util.js";

/**
 * Reports whether `value` contains a wide or fullwidth character.
 *
 * Emoji presentation counts, because that grapheme occupies two columns.
 * A non-string returns `false`. The input is not changed.
 *
 * @example
 * hasFullWidthCharacter("あ"); // true
 */
export function hasFullWidthCharacter(value: unknown): boolean {
    return typeof value === "string" && containsFullWidth(value);
}
