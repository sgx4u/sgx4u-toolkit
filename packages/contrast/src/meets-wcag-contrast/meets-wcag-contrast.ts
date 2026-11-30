import type { MeetsWCAGContrastArgumentsType } from "./meets-wcag-contrast.type.js";
import { getContrastRatio } from "../get-contrast-ratio/get-contrast-ratio.js";
import { describeReceived } from "../utils/describe-received.util.js";
import {
    readContrastLevel,
    readContrastUsage,
} from "../utils/read-wcag-options.util.js";
import { wcagContrastThreshold } from "../utils/wcag-contrast-threshold.util.js";

/**
 * Reports whether a foreground and background meet a WCAG 2.2 contrast threshold.
 */
export function meetsWCAGContrast(
    options: MeetsWCAGContrastArgumentsType,
): boolean | undefined {
    if (typeof options !== "object" || options === null) {
        throw new TypeError(
            `meetsWCAGContrast requires an object. Received ${describeReceived(options)}.`,
        );
    }

    const level = readContrastLevel(options.level, "meetsWCAGContrast");
    const usage = readContrastUsage(options.usage, "meetsWCAGContrast");
    const ratio = getContrastRatio(options);
    if (ratio === undefined) return undefined;

    return ratio >= wcagContrastThreshold(level, usage);
}
