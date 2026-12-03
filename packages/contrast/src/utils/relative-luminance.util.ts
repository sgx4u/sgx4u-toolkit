import type { RGBColor } from "../parse-color/parse-color.type.js";

/** sRGB encoded breakpoint from IEC 61966-2-1. WCAG 2.2 Note 2. */
const srgbLinearThreshold = 0.04045;

const srgbLinearSlope = 12.92;
const srgbOffset = 0.055;
const srgbScale = 1.055;
const srgbGamma = 2.4;

const redCoefficient = 0.2126;
const greenCoefficient = 0.7152;
const blueCoefficient = 0.0722;

/** WCAG 2.2 relative luminance. Alpha is ignored. */
export function relativeLuminance(color: RGBColor): number {
    return (
        redCoefficient * linearizeSrgbChannel(color.red) +
        greenCoefficient * linearizeSrgbChannel(color.green) +
        blueCoefficient * linearizeSrgbChannel(color.blue)
    );
}

/**
 * Converts one encoded sRGB channel, 0 to 255, to linear light, 0 to 1.
 *
 * The threshold is 0.04045. WCAG 2.2 Note 2 says the older 0.03928 has no
 * practical effect on 8-bit channels.
 */
export function linearizeSrgbChannel(channel: number): number {
    const encoded = channel / 255;
    if (encoded <= srgbLinearThreshold) return encoded / srgbLinearSlope;

    return ((encoded + srgbOffset) / srgbScale) ** srgbGamma;
}
