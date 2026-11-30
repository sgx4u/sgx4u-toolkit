import { describeReceived } from "../utils/describe-received.util.js";

/**
 * Estimates a token count from ASCII characters and non-ASCII code points.
 *
 * Counts Unicode code points, not UTF-16 code units. ASCII characters cost
 * a quarter token and every other code point costs one, then the sum is
 * rounded up. A non-empty string is at least 1. The input is not changed.
 *
 * @param text - The text to estimate.
 * @returns The estimated token count. Empty text is 0.
 * @throws {TypeError} When `text` is not a string.
 * @example
 * estimateTokenCount("hello"); // 2
 */
export function estimateTokenCount(text: string): number {
    if (typeof text !== "string") {
        throw new TypeError(
            `text must be a string. Received ${describeReceived(text)}.`,
        );
    }

    let asciiCharacterCount = 0;
    let nonAsciiCodePointCount = 0;

    for (const character of text) {
        const codePoint = character.codePointAt(0);
        if (codePoint !== undefined && codePoint <= 0x7f) {
            asciiCharacterCount += 1;
        } else {
            nonAsciiCodePointCount += 1;
        }
    }

    if (asciiCharacterCount === 0 && nonAsciiCodePointCount === 0) {
        return 0;
    }

    // English is about 5.3 characters per o200k token and code about 4.3.
    // Dividing ASCII by 4 over-estimates both. Non-ASCII is one token per
    // code point so Hindi and Bengali stay safe on cl100k-class tokenizers.
    return Math.ceil(asciiCharacterCount / 4 + nonAsciiCodePointCount);
}
