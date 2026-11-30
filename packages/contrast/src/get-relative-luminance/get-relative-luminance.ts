import { readColorArgument } from "../utils/read-color.util.js";
import { relativeLuminance } from "../utils/relative-luminance.util.js";
import type { RGBColor } from "../parse-color/parse-color.type.js";

/**
 * Returns the WCAG 2.2 relative luminance of an sRGB color.
 */
export function getRelativeLuminance(
    color: string | RGBColor,
): number | undefined {
    const resolved = readColorArgument({
        value: color,
        argumentName: "color",
        functionName: "getRelativeLuminance",
    });
    if (resolved === undefined) return undefined;

    return relativeLuminance(resolved);
}
