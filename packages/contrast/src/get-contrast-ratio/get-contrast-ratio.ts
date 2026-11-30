import type { GetContrastRatioArgumentsType } from "./get-contrast-ratio.type.js";
import { readColorPair } from "../utils/read-color.util.js";
import { contrastRatio } from "../utils/contrast-ratio.util.js";

/**
 * Returns the WCAG 2.2 contrast ratio between a foreground and a background.
 */
export function getContrastRatio(
    options: GetContrastRatioArgumentsType,
): number | undefined {
    const colors = readColorPair(options, "getContrastRatio");
    if (colors === undefined) return undefined;

    return contrastRatio(colors.foreground, colors.background);
}
