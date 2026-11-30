import {
    arabicLetterMark,
    byteOrderMark,
    ideographicVariationSelectorEnd,
    ideographicVariationSelectorStart,
    leftToRightMark,
    rightToLeftMark,
    tagCharacterEnd,
    tagCharacterStart,
    variationSelectorEnd,
    variationSelectorStart,
    zeroWidthJoiner,
    zeroWidthNonJoiner,
    zeroWidthSpace,
} from "../constants/hidden-character.constants.js";
import type { HiddenCharacterReason } from "../guard-text/guard-text.type.js";

/**
 * Why `codePoint` is hidden at `index`, or `undefined` when it is ordinary text.
 *
 * A leading U+FEFF is a byte order mark and is not hidden. The same character
 * later in the text is.
 */
export function classifyHiddenCharacter(
    codePoint: number,
    index: number,
): HiddenCharacterReason | undefined {
    if (codePoint >= tagCharacterStart && codePoint <= tagCharacterEnd) {
        return "tag";
    }
    if (
        (codePoint >= 0x202a && codePoint <= 0x202e) ||
        (codePoint >= 0x2066 && codePoint <= 0x2069)
    ) {
        return "bidi-control";
    }
    if (
        codePoint === leftToRightMark ||
        codePoint === rightToLeftMark ||
        codePoint === arabicLetterMark
    ) {
        return "directional-mark";
    }
    if (
        (codePoint >= variationSelectorStart &&
            codePoint <= variationSelectorEnd) ||
        (codePoint >= ideographicVariationSelectorStart &&
            codePoint <= ideographicVariationSelectorEnd)
    ) {
        return "variation-selector";
    }
    if (
        codePoint === zeroWidthSpace ||
        codePoint === zeroWidthNonJoiner ||
        codePoint === zeroWidthJoiner
    ) {
        return "zero-width";
    }
    if (
        (codePoint >= 0x2060 && codePoint <= 0x2064) ||
        (codePoint === byteOrderMark && index !== 0)
    ) {
        return "default-ignorable";
    }
    if (isControlCharacter(codePoint)) return "control";
    if (isPrivateUse(codePoint)) return "private-use";
    if (isNoncharacter(codePoint)) return "noncharacter";
    return undefined;
}

function isControlCharacter(codePoint: number): boolean {
    const isC0 =
        codePoint <= 0x1f &&
        codePoint !== 0x09 &&
        codePoint !== 0x0a &&
        codePoint !== 0x0d;
    const isDeleteOrC1 =
        codePoint === 0x7f || (codePoint >= 0x80 && codePoint <= 0x9f);
    return isC0 || isDeleteOrC1;
}

function isPrivateUse(codePoint: number): boolean {
    return (
        (codePoint >= 0xe000 && codePoint <= 0xf8ff) ||
        (codePoint >= 0xf0000 && codePoint <= 0xffffd) ||
        (codePoint >= 0x100000 && codePoint <= 0x10fffd)
    );
}

function isNoncharacter(codePoint: number): boolean {
    if (codePoint >= 0xfdd0 && codePoint <= 0xfdef) return true;
    const planeOffset = codePoint & 0xffff;
    return planeOffset === 0xfffe || planeOffset === 0xffff;
}
