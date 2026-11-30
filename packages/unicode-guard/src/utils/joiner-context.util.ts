import {
    isLeftOrDualJoining,
    isLetter,
    isNonZeroNonspacingMark,
    isNonspacingMark,
    isRightOrDualJoining,
    isTransparentJoining,
    isVirama,
    isVowelDependent,
} from "./character-class.util.js";
import { readCodePoint, readCodePointBefore } from "./read-code-point.util.js";
import { isSingleExplicitScript } from "./script-of.util.js";

function skipBackward(
    text: string,
    index: number,
    accept: (codePoint: number) => boolean,
): { index: number; codePoints: number[] } {
    const codePoints: number[] = [];
    let cursor = index;
    while (cursor > 0) {
        const previous = readCodePointBefore(text, cursor);
        if (previous === undefined || !accept(previous.codePoint)) break;
        codePoints.push(previous.codePoint);
        cursor = previous.index;
    }
    return { index: cursor, codePoints };
}

/**
 * UTS #39 §3.1.1 rule A1: `$LJ $T* ZWNJ $RJ`.
 *
 * Transparent characters are allowed only before the non-joiner. The matched
 * characters must share one script. The identifier-profile NFC precondition
 * is not applied, because the scan is not limited to normalized identifiers.
 */
export function matchesJoinerRuleA1(
    text: string,
    joinerIndex: number,
): boolean {
    const joiner = readCodePoint(text, joinerIndex);
    if (joiner === undefined) return false;

    const skipped = skipBackward(text, joinerIndex, isTransparentJoining);
    const left = readCodePointBefore(text, skipped.index);
    if (left === undefined || !isLeftOrDualJoining(left.codePoint))
        return false;

    const right = readCodePoint(text, joiner.nextIndex);
    if (right === undefined || !isRightOrDualJoining(right.codePoint)) {
        return false;
    }

    return isSingleExplicitScript([
        left.codePoint,
        ...skipped.codePoints,
        right.codePoint,
    ]);
}

function viramaContextBefore(
    text: string,
    joinerIndex: number,
): number[] | undefined {
    const afterVirama = skipBackward(
        text,
        joinerIndex,
        (codePoint) =>
            isNonZeroNonspacingMark(codePoint) && !isVirama(codePoint),
    );
    const virama = readCodePointBefore(text, afterVirama.index);
    if (virama === undefined || !isVirama(virama.codePoint)) return undefined;

    const beforeVirama = skipBackward(text, virama.index, isNonspacingMark);
    const letter = readCodePointBefore(text, beforeVirama.index);
    if (letter === undefined || !isLetter(letter.codePoint)) return undefined;

    return [
        letter.codePoint,
        ...beforeVirama.codePoints,
        virama.codePoint,
        ...afterVirama.codePoints,
    ];
}

/**
 * UTS #39 §3.1.1 rule A2: `$L $M* $V $M1* ZWNJ $M1* $L`.
 */
export function matchesJoinerRuleA2(
    text: string,
    joinerIndex: number,
): boolean {
    const joiner = readCodePoint(text, joinerIndex);
    if (joiner === undefined) return false;

    const before = viramaContextBefore(text, joinerIndex);
    if (before === undefined) return false;

    const afterMarks = skipForwardMarks(text, joiner.nextIndex);
    const letter = readCodePoint(text, afterMarks.nextIndex);
    if (letter === undefined || !isLetter(letter.codePoint)) return false;

    return isSingleExplicitScript([
        ...before,
        ...afterMarks.codePoints,
        letter.codePoint,
    ]);
}

/**
 * UTS #39 §3.1.1 rule B: `$L $M* $V $M1* ZWJ (?!$D)`.
 *
 * `$D` is Indic_Syllabic_Category=Vowel_Dependent. The check is the character
 * immediately after the joiner, not after skipping marks.
 */
export function matchesJoinerRuleB(text: string, joinerIndex: number): boolean {
    const joiner = readCodePoint(text, joinerIndex);
    if (joiner === undefined) return false;

    const before = viramaContextBefore(text, joinerIndex);
    if (before === undefined) return false;

    const following = readCodePoint(text, joiner.nextIndex);
    if (following !== undefined && isVowelDependent(following.codePoint)) {
        return false;
    }
    return isSingleExplicitScript(before);
}

function skipForwardMarks(
    text: string,
    index: number,
): { nextIndex: number; codePoints: number[] } {
    const codePoints: number[] = [];
    let cursor = index;
    while (cursor < text.length) {
        const current = readCodePoint(text, cursor);
        if (
            current === undefined ||
            !isNonZeroNonspacingMark(current.codePoint)
        ) {
            break;
        }
        codePoints.push(current.codePoint);
        cursor = current.nextIndex;
    }
    return { nextIndex: cursor, codePoints };
}
