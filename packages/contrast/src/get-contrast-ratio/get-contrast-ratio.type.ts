import type { RGBColor } from "../parse-color/parse-color.type.js";

/** The two colors compared by `getContrastRatio`. */
export type GetContrastRatioArgumentsType = {
    /** The color drawn on top. A string is parsed as CSS sRGB. */
    foreground: string | RGBColor;

    /**
     * The color behind `foreground`.
     *
     * A translucent background has no contrast ratio, because the backdrop
     * behind it is unknown.
     */
    background: string | RGBColor;
};
