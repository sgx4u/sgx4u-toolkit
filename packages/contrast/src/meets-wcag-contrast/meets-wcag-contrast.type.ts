import type { RGBColor } from "../parse-color/parse-color.type.js";
import type {
    WCAGContrastLevelType,
    WCAGContrastUsageType,
} from "../types/wcag-contrast.type.js";

/** Colors and the WCAG threshold `meetsWCAGContrast` applies. */
export type MeetsWCAGContrastArgumentsType = {
    /** The color drawn on top. */
    foreground: string | RGBColor;

    /** The color behind `foreground`. A translucent background has no result. */
    background: string | RGBColor;

    /**
     * WCAG 2.2 level to test.
     *
     * @defaultValue "AA"
     */
    level?: WCAGContrastLevelType;

    /**
     * How the contrast is used.
     *
     * Large text is at least 18pt, or at least 14pt and bold. Non-text
     * covers user interface components and graphical objects. Non-text has
     * no AAA criterion, so `AAA` uses the same 3:1 threshold as `AA`.
     *
     * @defaultValue "normal-text"
     */
    usage?: WCAGContrastUsageType;
};
