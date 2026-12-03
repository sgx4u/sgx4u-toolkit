import type { RgbColor } from "../parse-color/parse-color.type.js";
import { relativeLuminance } from "./relative-luminance.util.js";

/** WCAG adds 0.05 so the ratio stays defined when one luminance is 0. */
const contrastOffset = 0.05;

/**
 * WCAG 2.2 contrast ratio of two opaque colors, or of a translucent
 * foreground already composited by the caller.
 *
 * A translucent background returns `undefined` because the backdrop behind
 * it is unknown. The ratio is not rounded.
 */
export function contrastRatio(
    foreground: RgbColor & { alpha: number },
    background: RgbColor & { alpha: number },
): number | undefined {
    if (background.alpha < 1) return undefined;

    const visibleForeground = compositeForeground(foreground, background);
    const foregroundLuminance = relativeLuminance(visibleForeground);
    const backgroundLuminance = relativeLuminance(background);
    const lighter = Math.max(foregroundLuminance, backgroundLuminance);
    const darker = Math.min(foregroundLuminance, backgroundLuminance);

    return (lighter + contrastOffset) / (darker + contrastOffset);
}

/**
 * Source-over composite of a straight-alpha foreground onto a background.
 *
 * The result is a new opaque color. Neither argument is modified.
 */
export function compositeForeground(
    foreground: RgbColor & { alpha: number },
    background: RgbColor & { alpha: number },
): RgbColor & { alpha: number } {
    const alpha = foreground.alpha;
    if (alpha >= 1) {
        return {
            red: foreground.red,
            green: foreground.green,
            blue: foreground.blue,
            alpha: 1,
        };
    }

    const remaining = 1 - alpha;
    return {
        red: foreground.red * alpha + background.red * remaining,
        green: foreground.green * alpha + background.green * remaining,
        blue: foreground.blue * alpha + background.blue * remaining,
        alpha: 1,
    };
}
