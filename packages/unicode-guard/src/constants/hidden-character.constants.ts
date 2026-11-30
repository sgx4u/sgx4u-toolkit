/** First code point of the Unicode Tags block. */
export const tagCharacterStart = 0xe0000;

/** Last code point of the Unicode Tags block. */
export const tagCharacterEnd = 0xe007f;

/** First tag character that encodes an ASCII character (U+0020). */
export const tagSpecStart = 0xe0020;

/** Last tag character that encodes an ASCII character (U+007E). */
export const tagSpecEnd = 0xe007e;

/** U+E007F CANCEL TAG, the end of an emoji tag sequence. */
export const cancelTag = 0xe007f;

export const zeroWidthSpace = 0x200b;
export const zeroWidthNonJoiner = 0x200c;
export const zeroWidthJoiner = 0x200d;
export const leftToRightMark = 0x200e;
export const rightToLeftMark = 0x200f;
export const arabicLetterMark = 0x061c;
export const byteOrderMark = 0xfeff;

/** U+FE0F VARIATION SELECTOR-16, the emoji presentation selector. */
export const emojiPresentationSelector = 0xfe0f;

export const variationSelectorStart = 0xfe00;
export const variationSelectorEnd = 0xfe0f;
export const ideographicVariationSelectorStart = 0xe0100;
export const ideographicVariationSelectorEnd = 0xe01ef;

export const combiningEnclosingKeycap = 0x20e3;
