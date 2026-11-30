import {
    ideographicVariationSelectorEnd,
    ideographicVariationSelectorStart,
} from "../../constants/hidden-character.constants.js";
import { readCodePoint } from "../../utils/read-code-point.util.js";
import { assertString } from "../../utils/read-guard-options.util.js";
import { isRegisteredSequence } from "../utils/registered-ideographic-variation.util.js";

/**
 * Reports whether `sequence` is one registered ideographic variation sequence.
 *
 * The check uses the Ideographic Variation Database of 2026-08-03.
 *
 * @param sequence - Exactly one base character followed by one variation
 * selector from U+E0100..U+E01EF. Anything longer or shorter is `false`.
 * @throws {TypeError} When `sequence` is not a string.
 * @example
 * isRegisteredIdeographicVariation("\u3402\u{E0100}"); // true
 */
export function isRegisteredIdeographicVariation(sequence: string): boolean {
    assertString(sequence, "sequence", "isRegisteredIdeographicVariation");

    const base = readCodePoint(sequence, 0);
    if (base === undefined) return false;
    const selector = readCodePoint(sequence, base.nextIndex);
    if (selector === undefined || selector.nextIndex !== sequence.length) {
        return false;
    }
    if (
        selector.codePoint < ideographicVariationSelectorStart ||
        selector.codePoint > ideographicVariationSelectorEnd
    ) {
        return false;
    }
    return isRegisteredSequence(base.codePoint, selector.codePoint);
}
