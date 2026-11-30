import {
    tagSpecEnd,
    tagSpecStart,
} from "../constants/hidden-character.constants.js";
import { matchRecommendedEmojiTagSequence } from "../utils/emoji-sequence.util.js";
import { readCodePoint } from "../utils/read-code-point.util.js";
import { assertString } from "../utils/read-guard-options.util.js";

/**
 * Decodes ASCII hidden in tag characters outside an RGI emoji tag sequence.
 *
 * @returns The hidden message, or `undefined` when there is none.
 * @throws {TypeError} When `text` is not a string.
 * @example
 * revealHiddenText("a\u{E0068}\u{E0069}"); // "hi"
 */
export function revealHiddenText(text: string): string | undefined {
    assertString(text, "text", "revealHiddenText");

    let hidden = "";
    let index = 0;
    while (index < text.length) {
        const tagSequenceLength = matchRecommendedEmojiTagSequence(text, index);
        if (tagSequenceLength > 0) {
            index += tagSequenceLength;
            continue;
        }

        const current = readCodePoint(text, index);
        if (current === undefined) break;
        if (
            current.codePoint >= tagSpecStart &&
            current.codePoint <= tagSpecEnd
        ) {
            hidden += String.fromCharCode(current.codePoint - 0xe0000);
        }
        index = current.nextIndex;
    }

    if (hidden.length === 0) return undefined;
    return hidden;
}
