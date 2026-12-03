import type { MeetsWcagContrastArgumentsType } from "./meets-wcag-contrast.type.js";
import { getContrastRatio } from "../get-contrast-ratio/get-contrast-ratio.js";

import { assertOptionsObject } from "../utils/read-color.util.js";
import {
    readContrastLevel,
    readContrastUsage,
} from "../utils/read-wcag-options.util.js";
import { wcagContrastThreshold } from "../utils/wcag-contrast-threshold.util.js";

/**
 * Reports whether a foreground and background meet a WCAG 2.2 contrast threshold.
 *
 * The ratio is not rounded, so 4.499 fails AA normal text. Non-text has no
 * AAA criterion, so `level: "AAA"` with `usage: "non-text"` uses 3:1.
 *
 * @returns `undefined` when a color is unrecognized or the background is translucent.
 * @throws {TypeError} When the argument is not a non-array object, a color has the wrong type, or `level` or `usage` is not a known value.
 * @example
 * meetsWcagContrast({ foreground: "red", background: "white" }); // false
 */
export function meetsWcagContrast(
    options: MeetsWcagContrastArgumentsType,
): boolean | undefined {
    assertOptionsObject(options, "meetsWcagContrast");

    const level = readContrastLevel(options.level, "meetsWcagContrast");
    const usage = readContrastUsage(options.usage, "meetsWcagContrast");
    const ratio = getContrastRatio(options);
    if (ratio === undefined) return undefined;

    return ratio >= wcagContrastThreshold(level, usage);
}
