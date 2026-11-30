import type { RGBColor } from "../parse-color/parse-color.type.js";
import type {
    WCAGContrastLevelType,
    WCAGContrastUsageType,
} from "../types/wcag-contrast.type.js";

/** The foreground `getNearestPassingColor` moves until the contrast passes. */
export type GetNearestPassingColorArgumentsType = {
    /** The color to adjust. A translucent foreground is composited first. */
    foreground: string | RGBColor;

    /**
     * The color that stays put.
     *
     * A translucent background returns `undefined`, because the backdrop
     * behind it is unknown.
     */
    background: string | RGBColor;

    /**
     * WCAG 2.2 level the result must meet.
     *
     * @defaultValue "AA"
     */
    level?: WCAGContrastLevelType;

    /**
     * How the contrast is used. Large text is at least 18pt, or 14pt and bold.
     *
     * Non-text has no AAA criterion, so AAA non-text uses 3:1.
     *
     * @defaultValue "normal-text"
     */
    usage?: WCAGContrastUsageType;
};
