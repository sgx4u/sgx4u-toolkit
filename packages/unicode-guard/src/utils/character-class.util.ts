import {
    dualJoiningRanges,
    emojiPresentationBaseRanges,
    explicitJoiningRanges,
    explicitTransparentRanges,
    leftJoiningRanges,
    nonZeroNonspacingMarkRanges,
    rightJoiningRanges,
    viramaRanges,
    vowelDependentRanges,
} from "../data/character-class.data.js";
import { codePointInRanges } from "./code-point-ranges.util.js";

const letterPattern = /\p{L}/u;
const nonspacingMarkPattern = /\p{Mn}/u;
const enclosingMarkPattern = /\p{Me}/u;
const formatPattern = /\p{Cf}/u;
const emojiCharacterPattern = /\p{Emoji}/u;
const emojiModifierBasePattern = /\p{Emoji_Modifier_Base}/u;
const emojiModifierPattern = /\p{Emoji_Modifier}/u;
const regionalIndicatorPattern = /\p{Regional_Indicator}/u;

export function isLetter(codePoint: number): boolean {
    return matchesProperty(letterPattern, codePoint);
}

export function isNonspacingMark(codePoint: number): boolean {
    return matchesProperty(nonspacingMarkPattern, codePoint);
}

export function isEmojiCharacter(codePoint: number): boolean {
    return matchesProperty(emojiCharacterPattern, codePoint);
}

export function isEmojiModifierBase(codePoint: number): boolean {
    return matchesProperty(emojiModifierBasePattern, codePoint);
}

export function isEmojiModifier(codePoint: number): boolean {
    return matchesProperty(emojiModifierPattern, codePoint);
}

export function isRegionalIndicator(codePoint: number): boolean {
    return matchesProperty(regionalIndicatorPattern, codePoint);
}

export function isVirama(codePoint: number): boolean {
    return codePointInRanges(codePoint, viramaRanges);
}

export function isNonZeroNonspacingMark(codePoint: number): boolean {
    return codePointInRanges(codePoint, nonZeroNonspacingMarkRanges);
}

export function isVowelDependent(codePoint: number): boolean {
    return codePointInRanges(codePoint, vowelDependentRanges);
}

export function isEmojiPresentationBase(codePoint: number): boolean {
    return codePointInRanges(codePoint, emojiPresentationBaseRanges);
}

export function isLeftOrDualJoining(codePoint: number): boolean {
    return (
        codePointInRanges(codePoint, dualJoiningRanges) ||
        codePointInRanges(codePoint, leftJoiningRanges)
    );
}

export function isRightOrDualJoining(codePoint: number): boolean {
    return (
        codePointInRanges(codePoint, dualJoiningRanges) ||
        codePointInRanges(codePoint, rightJoiningRanges)
    );
}

/**
 * Joining_Type=Transparent.
 *
 * ArabicShaping.txt lists the exceptions. Every other nonspacing mark,
 * enclosing mark, or format character is transparent, which is the Unicode
 * default for those general categories.
 */
export function isTransparentJoining(codePoint: number): boolean {
    if (codePointInRanges(codePoint, explicitTransparentRanges)) return true;
    if (codePointInRanges(codePoint, explicitJoiningRanges)) return false;
    return (
        matchesProperty(nonspacingMarkPattern, codePoint) ||
        matchesProperty(enclosingMarkPattern, codePoint) ||
        matchesProperty(formatPattern, codePoint)
    );
}

function matchesProperty(pattern: RegExp, codePoint: number): boolean {
    if (codePoint >= 0xd800 && codePoint <= 0xdfff) return false;
    return pattern.test(String.fromCodePoint(codePoint));
}
