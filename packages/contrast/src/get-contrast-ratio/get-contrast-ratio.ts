import type { GetContrastRatioArgumentsType } from "./get-contrast-ratio.type.js";
import { readColorPair } from "../utils/read-color.util.js";
import { contrastRatio } from "../utils/contrast-ratio.util.js";

/**
 * Returns the WCAG 2.2 contrast ratio between a foreground and a background.
 *
 * The ratio is not rounded. A translucent foreground is composited over
 * the background first. For opaque colors the ratio is symmetric.
 *
 * @returns `undefined` when a color is unrecognized or the background is translucent.
 * @throws {TypeError} When the argument is not a non-array object, or a color has the wrong type.
 * @example
 * getContrastRatio({ foreground: "black", background: "white" }); // 21
 */
export function getContrastRatio(
    options: GetContrastRatioArgumentsType,
): number | undefined {
    const colors = readColorPair(options, "getContrastRatio");
    if (colors === undefined) return undefined;

    return contrastRatio(colors.foreground, colors.background);
}
