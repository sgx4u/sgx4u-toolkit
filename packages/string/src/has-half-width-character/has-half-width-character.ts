import { containsHalfWidth } from "../utils/display-width.util.js";

/**
 * Reports whether `value` contains a halfwidth character.
 *
 * Halfwidth katakana and the halfwidth forms in the FF00 block qualify.
 * Ordinary ASCII does not. A non-string returns `false`.
 *
 * @example
 * hasHalfWidthCharacter("ｱ"); // true
 */
export function hasHalfWidthCharacter(value: unknown): boolean {
    return typeof value === "string" && containsHalfWidth(value);
}
