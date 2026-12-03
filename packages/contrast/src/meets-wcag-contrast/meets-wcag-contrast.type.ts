import type { RgbColor } from "../parse-color/parse-color.type.js";
import type {
    WcagContrastLevelType,
    WcagContrastUsageType,
} from "../types/wcag-contrast.type.js";

/** Colors and the WCAG threshold `meetsWcagContrast` applies. */
export type MeetsWcagContrastArgumentsType = {
    /** The color drawn on top. */
    foreground: string | RgbColor;

    /** The color behind `foreground`. A translucent background has no result. */
    background: string | RgbColor;

    /**
     * WCAG 2.2 level to test.
     *
     * @defaultValue "AA"
     */
    level?: WcagContrastLevelType;

    /**
     * How the contrast is used.
     *
     * Large text is at least 18pt, or at least 14pt and bold. Non-text
     * covers user interface components and graphical objects. Non-text has
     * no AAA criterion, so `AAA` uses the same 3:1 threshold as `AA`.
     *
     * @defaultValue "normal-text"
     */
    usage?: WcagContrastUsageType;
};
