import type { RgbColor } from "../parse-color/parse-color.type.js";
import type { WcagContrastUsageType } from "../types/wcag-contrast.type.js";

/** Colors whose strongest WCAG level `getWcagContrastLevel` reports. */
export type GetWcagContrastLevelArgumentsType = {
    /** The color drawn on top. */
    foreground: string | RgbColor;

    /** The color behind `foreground`. A translucent background has no result. */
    background: string | RgbColor;

    /**
     * How the contrast is used.
     *
     * Large text is at least 18pt, or at least 14pt and bold. Non-text has
     * no AAA criterion, so a non-text pair that meets 3:1 is reported as
     * `AAA`.
     *
     * @defaultValue "normal-text"
     */
    usage?: WcagContrastUsageType;
};
