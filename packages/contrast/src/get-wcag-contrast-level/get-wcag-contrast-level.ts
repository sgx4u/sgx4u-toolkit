import type { GetWCAGContrastLevelArgumentsType } from "./get-wcag-contrast-level.type.js";
import type { WCAGContrastRatingType } from "../types/wcag-contrast.type.js";
import { getContrastRatio } from "../get-contrast-ratio/get-contrast-ratio.js";

import { assertOptionsObject } from "../utils/read-color.util.js";
import { readContrastUsage } from "../utils/read-wcag-options.util.js";
import { wcagContrastThreshold } from "../utils/wcag-contrast-threshold.util.js";

/**
 * Returns the strongest WCAG 2.2 contrast level a foreground and background meet.
 *
 * Non-text uses 3:1 for both levels, so a passing non-text pair is `"AAA"`.
 *
 * @returns `"fail"` when the ratio is below AA, or `undefined` when a color is unrecognized or the background is translucent.
 * @throws {TypeError} When the argument is not a non-array object, a color has the wrong type, or `usage` is not a known value.
 * @example
 * getWCAGContrastLevel({ foreground: "black", background: "white" }); // "AAA"
 */
export function getWCAGContrastLevel(
    options: GetWCAGContrastLevelArgumentsType,
): WCAGContrastRatingType | undefined {
    assertOptionsObject(options, "getWCAGContrastLevel");

    const usage = readContrastUsage(options.usage, "getWCAGContrastLevel");
    const ratio = getContrastRatio(options);
    if (ratio === undefined) return undefined;
    if (ratio >= wcagContrastThreshold("AAA", usage)) return "AAA";
    if (ratio >= wcagContrastThreshold("AA", usage)) return "AA";

    return "fail";
}
