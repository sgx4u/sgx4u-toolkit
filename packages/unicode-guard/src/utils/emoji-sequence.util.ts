import { recommendedEmojiTagSequences } from "../data/character-class.data.js";
import {
    combiningEnclosingKeycap,
    emojiPresentationSelector,
    zeroWidthJoiner,
} from "../constants/hidden-character.constants.js";
import {
    isEmojiCharacter,
    isEmojiModifier,
    isEmojiModifierBase,
    isEmojiPresentationBase,
    isRegionalIndicator,
} from "./character-class.util.js";
import { readCodePoint } from "./read-code-point.util.js";

/**
 * UTF-16 length of an RGI emoji tag sequence starting at `index`, or 0.
 *
 * Unicode Emoji 17.0 recommends three of these: the flags of England,
 * Scotland, and Wales. A well-formed tag sequence with any other base is
 * the smuggling wrapper (emoji, hidden tags, cancel tag), so it is not kept.
 */
export function matchRecommendedEmojiTagSequence(
    text: string,
    index: number,
): number {
    for (const sequence of recommendedEmojiTagSequences) {
        if (text.startsWith(sequence, index)) return sequence.length;
    }
    return 0;
}

function matchEmojiCharacter(text: string, index: number): number {
    const current = readCodePoint(text, index);
    if (current === undefined || !isEmojiCharacter(current.codePoint)) return 0;
    return current.nextIndex - index;
}

function matchEmojiPresentation(text: string, index: number): number {
    const base = readCodePoint(text, index);
    if (base === undefined || !isEmojiPresentationBase(base.codePoint))
        return 0;

    const selector = readCodePoint(text, base.nextIndex);
    if (
        selector === undefined ||
        selector.codePoint !== emojiPresentationSelector
    ) {
        return 0;
    }
    return selector.nextIndex - index;
}

function matchEmojiModifierSequence(text: string, index: number): number {
    const base = readCodePoint(text, index);
    if (base === undefined || !isEmojiModifierBase(base.codePoint)) return 0;

    const modifier = readCodePoint(text, base.nextIndex);
    if (modifier === undefined || !isEmojiModifier(modifier.codePoint))
        return 0;
    return modifier.nextIndex - index;
}

function matchEmojiFlag(text: string, index: number): number {
    const first = readCodePoint(text, index);
    if (first === undefined || !isRegionalIndicator(first.codePoint)) return 0;

    const second = readCodePoint(text, first.nextIndex);
    if (second === undefined || !isRegionalIndicator(second.codePoint))
        return 0;
    return second.nextIndex - index;
}

function isKeycapBase(codePoint: number): boolean {
    return (
        (codePoint >= 0x30 && codePoint <= 0x39) ||
        codePoint === 0x23 ||
        codePoint === 0x2a
    );
}

function matchEmojiKeycap(text: string, index: number): number {
    const base = readCodePoint(text, index);
    if (base === undefined || !isKeycapBase(base.codePoint)) return 0;

    const selector = readCodePoint(text, base.nextIndex);
    if (
        selector === undefined ||
        selector.codePoint !== emojiPresentationSelector
    ) {
        return 0;
    }

    const keycap = readCodePoint(text, selector.nextIndex);
    if (keycap === undefined || keycap.codePoint !== combiningEnclosingKeycap) {
        return 0;
    }
    return keycap.nextIndex - index;
}

/**
 * UTF-16 length of one emoji ZWJ element (UTS #51 ED-15a), or 0.
 *
 * The longest match wins so a presentation selector or flag stays inside
 * the element instead of being scanned on its own.
 */
function matchEmojiZwjElement(text: string, index: number): number {
    return Math.max(
        matchRecommendedEmojiTagSequence(text, index),
        matchEmojiKeycap(text, index),
        matchEmojiFlag(text, index),
        matchEmojiModifierSequence(text, index),
        matchEmojiPresentation(text, index),
        matchEmojiCharacter(text, index),
    );
}

/**
 * UTF-16 length of `element (ZWJ element)+` starting at `index`, or 0.
 */
export function matchEmojiZwjSequence(text: string, index: number): number {
    const firstElement = matchEmojiZwjElement(text, index);
    if (firstElement === 0) return 0;

    let cursor = index + firstElement;
    let joinerCount = 0;
    while (cursor < text.length) {
        const joiner = readCodePoint(text, cursor);
        if (joiner === undefined || joiner.codePoint !== zeroWidthJoiner) break;

        const elementLength = matchEmojiZwjElement(text, joiner.nextIndex);
        if (elementLength === 0) break;
        joinerCount += 1;
        cursor = joiner.nextIndex + elementLength;
    }

    if (joinerCount === 0) return 0;
    return cursor - index;
}

/**
 * UTF-16 length of emoji structure whose hidden characters stay when
 * `emojiSequences` is on: a ZWJ sequence, an RGI flag tag sequence, a
 * keycap, or a valid emoji presentation sequence.
 */
export function matchKeptEmojiSequence(text: string, index: number): number {
    const zwjSequence = matchEmojiZwjSequence(text, index);
    if (zwjSequence > 0) return zwjSequence;

    const tagSequence = matchRecommendedEmojiTagSequence(text, index);
    if (tagSequence > 0) return tagSequence;

    const keycap = matchEmojiKeycap(text, index);
    if (keycap > 0) return keycap;

    return matchEmojiPresentation(text, index);
}
