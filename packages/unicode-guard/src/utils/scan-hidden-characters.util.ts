import {
    ideographicVariationSelectorEnd,
    ideographicVariationSelectorStart,
    zeroWidthJoiner,
    zeroWidthNonJoiner,
} from "../constants/hidden-character.constants.js";
import type {
    GuardTextResult,
    RemovedHiddenCharacter,
} from "../guard-text/guard-text.type.js";
import { classifyHiddenCharacter } from "./classify-hidden-character.util.js";
import { matchKeptEmojiSequence } from "./emoji-sequence.util.js";
import {
    matchesJoinerRuleA1,
    matchesJoinerRuleA2,
    matchesJoinerRuleB,
} from "./joiner-context.util.js";
import { readCodePoint } from "./read-code-point.util.js";
import type { ResolvedGuardOptions } from "./read-guard-options.util.js";
import { hasRightToLeftScript } from "./right-to-left-script.util.js";

const ideographicPattern = /^\p{Ideographic}$/u;

/**
 * Scans `text` once. Detect mode returns the same string. Strip and escape
 * build a new string, then optionally normalize it.
 */
export function scanHiddenCharacters(
    text: string,
    options: ResolvedGuardOptions,
): GuardTextResult {
    const keepDirectionalMarks =
        options.keep.directionalMarksInRightToLeftText &&
        hasRightToLeftScript(text);
    const removed: RemovedHiddenCharacter[] = [];
    const pieces: string[] = [];
    const recording = options.mode !== "detect";
    let index = 0;
    let removedCount = 0;

    while (index < text.length) {
        if (options.keep.emojiSequences) {
            const emojiLength = matchKeptEmojiSequence(text, index);
            if (emojiLength > 0) {
                if (recording)
                    pieces.push(text.slice(index, index + emojiLength));
                index += emojiLength;
                continue;
            }
        }

        const variationLength = matchIdeographicVariation(text, index);
        if (variationLength > 0) {
            if (recording) {
                pieces.push(text.slice(index, index + variationLength));
            }
            index += variationLength;
            continue;
        }

        const current = readCodePoint(text, index);
        if (current === undefined) break;

        const reason = classifyHiddenCharacter(current.codePoint, index);
        const kept =
            reason === undefined ||
            shouldKeepHiddenCharacter({
                text,
                index,
                codePoint: current.codePoint,
                reason,
                options,
                keepDirectionalMarks,
            });

        if (!kept && reason !== undefined) {
            removed.push({
                codePoint: current.codePoint,
                index,
                reason,
            });
            removedCount += 1;
            if (options.mode === "escape") {
                pieces.push(formatCodePointMarker(current.codePoint));
            }
            index = current.nextIndex;
            continue;
        }

        if (recording) pieces.push(text.slice(index, current.nextIndex));
        index = current.nextIndex;
    }

    if (options.mode === "detect") return { text, removed };

    const unchanged = removedCount === 0;
    let result = unchanged ? text : pieces.join("");
    if (options.normalize === "NFC" || options.normalize === "NFKC") {
        result = result.normalize(options.normalize);
    }
    return { text: result, removed };
}

function shouldKeepHiddenCharacter({
    text,
    index,
    codePoint,
    reason,
    options,
    keepDirectionalMarks,
}: {
    text: string;
    index: number;
    codePoint: number;
    reason: NonNullable<ReturnType<typeof classifyHiddenCharacter>>;
    options: ResolvedGuardOptions;
    keepDirectionalMarks: boolean;
}): boolean {
    if (reason === "directional-mark") return keepDirectionalMarks;
    if (reason === "bidi-control") return options.keep.bidiControls;
    if (!options.keep.joinersInScripts || reason !== "zero-width") return false;
    if (codePoint === zeroWidthNonJoiner) {
        return (
            matchesJoinerRuleA1(text, index) || matchesJoinerRuleA2(text, index)
        );
    }
    if (codePoint === zeroWidthJoiner) return matchesJoinerRuleB(text, index);
    return false;
}

/**
 * Length of an ideograph followed by VS17..VS256, or 0.
 *
 * The root entry does not check the Ideographic Variation Database, because
 * that table would add about 17 kB brotli to every import. Exact validation is
 * on the `@sgx4u/unicode-guard/ideographic-variation` subpath.
 */
function matchIdeographicVariation(text: string, index: number): number {
    const base = readCodePoint(text, index);
    if (base === undefined) return 0;

    const selector = readCodePoint(text, base.nextIndex);
    if (
        selector === undefined ||
        selector.codePoint < ideographicVariationSelectorStart ||
        selector.codePoint > ideographicVariationSelectorEnd
    ) {
        return 0;
    }
    if (!ideographicPattern.test(String.fromCodePoint(base.codePoint))) {
        return 0;
    }
    return selector.nextIndex - index;
}

function formatCodePointMarker(codePoint: number): string {
    const hexadecimal = codePoint.toString(16).toUpperCase().padStart(4, "0");
    return `<U+${hexadecimal}>`;
}
