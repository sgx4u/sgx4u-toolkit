import {
    ideographicVariationSelectorEnd,
    ideographicVariationSelectorStart,
} from "../../constants/hidden-character.constants.js";
import { readCodePoint } from "../../utils/read-code-point.util.js";
import { assertString } from "../../utils/read-guard-options.util.js";
import { isRegisteredSequence } from "../utils/registered-ideographic-variation.util.js";

/**
 * Returns `text` without ideographic variation selectors that do not form a
 * registered sequence with the character before them.
 *
 * Only U+E0100..U+E01EF (VS17..VS256) are checked against the Ideographic
 * Variation Database. Other characters, including VS1..VS16, are not changed.
 * Run it after `guardText`, which keeps VS17..VS256 after any ideograph.
 *
 * @throws {TypeError} When `text` is not a string.
 * @example
 * stripUnregisteredIdeographicVariations("\u4E00\u{E0120}"); // "\u4E00"
 */
export function stripUnregisteredIdeographicVariations(text: string): string {
    assertString(text, "text", "stripUnregisteredIdeographicVariations");

    let result = "";
    let previousCodePoint: number | undefined;
    let index = 0;
    while (index < text.length) {
        const current = readCodePoint(text, index);
        if (current === undefined) break;
        const isUnregisteredSelector =
            current.codePoint >= ideographicVariationSelectorStart &&
            current.codePoint <= ideographicVariationSelectorEnd &&
            (previousCodePoint === undefined ||
                !isRegisteredSequence(previousCodePoint, current.codePoint));
        if (!isUnregisteredSelector) {
            result += text.slice(index, current.nextIndex);
        }
        previousCodePoint = current.codePoint;
        index = current.nextIndex;
    }
    return result;
}
