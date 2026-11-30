import type { GetWCAGContrastLevelArgumentsType } from "./get-wcag-contrast-level.type.js";
import type { WCAGContrastRatingType } from "../types/wcag-contrast.type.js";
import { getContrastRatio } from "../get-contrast-ratio/get-contrast-ratio.js";
import { describeReceived } from "../utils/describe-received.util.js";
import { readContrastUsage } from "../utils/read-wcag-options.util.js";
import { wcagContrastThreshold } from "../utils/wcag-contrast-threshold.util.js";

/**
 * Returns the strongest WCAG 2.2 contrast level a foreground and background meet.
 */
export function getWCAGContrastLevel(
    options: GetWCAGContrastLevelArgumentsType,
): WCAGContrastRatingType | undefined {
    if (typeof options !== "object" || options === null) {
        throw new TypeError(
            `getWCAGContrastLevel requires an object. Received ${describeReceived(options)}.`,
        );
    }

    const usage = readContrastUsage(options.usage, "getWCAGContrastLevel");
    const ratio = getContrastRatio(options);
    if (ratio === undefined) return undefined;
    if (ratio >= wcagContrastThreshold("AAA", usage)) return "AAA";
    if (ratio >= wcagContrastThreshold("AA", usage)) return "AA";

    return "fail";
}
