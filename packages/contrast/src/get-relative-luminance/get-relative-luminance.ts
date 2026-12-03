import { readColorArgument } from "../utils/read-color.util.js";
import { relativeLuminance } from "../utils/relative-luminance.util.js";
import type { RgbColor } from "../parse-color/parse-color.type.js";

/**
 * Returns the WCAG 2.2 relative luminance of an sRGB color.
 *
 * Alpha is ignored, so `transparent` has the luminance of black. The
 * result is not rounded.
 *
 * @returns `undefined` when `color` is not a supported color, or a channel is outside 0 to 255.
 * @throws {TypeError} When `color` is not a string or an RGB color, or a channel or `alpha` is not a number.
 * @example
 * getRelativeLuminance("#ffffff"); // 1
 */
export function getRelativeLuminance(
    color: string | RgbColor,
): number | undefined {
    const resolved = readColorArgument({
        value: color,
        argumentName: "color",
        functionName: "getRelativeLuminance",
    });
    if (resolved === undefined) return undefined;

    return relativeLuminance(resolved);
}
