/** One Unicode code point and the UTF-16 indexes around it. */
export interface CodePointAt {
    codePoint: number;
    index: number;
    nextIndex: number;
}

/**
 * Reads the code point that starts at `index`.
 *
 * A lone surrogate is returned as that surrogate value with a length of one
 * UTF-16 code unit. The read does not throw.
 */
export function readCodePoint(
    text: string,
    index: number,
): CodePointAt | undefined {
    if (index < 0 || index >= text.length) return undefined;

    const codePoint = text.codePointAt(index);
    if (codePoint === undefined) return undefined;

    return {
        codePoint,
        index,
        nextIndex: index + (codePoint > 0xffff ? 2 : 1),
    };
}

/**
 * Reads the code point that ends immediately before `index`.
 */
export function readCodePointBefore(
    text: string,
    index: number,
): CodePointAt | undefined {
    if (index <= 0 || index > text.length) return undefined;

    const previousUnit = text.charCodeAt(index - 1);
    const previousIsLowSurrogate =
        previousUnit >= 0xdc00 && previousUnit <= 0xdfff;
    if (previousIsLowSurrogate && index >= 2) {
        const leadUnit = text.charCodeAt(index - 2);
        const leadIsHighSurrogate = leadUnit >= 0xd800 && leadUnit <= 0xdbff;
        if (leadIsHighSurrogate) return readCodePoint(text, index - 2);
    }

    return readCodePoint(text, index - 1);
}
