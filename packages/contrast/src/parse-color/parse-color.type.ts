/**
 * An sRGB color.
 *
 * Channels are not rounded. `parseColor` always sets `alpha`. Callers of
 * the contrast functions may omit it.
 */
export type RGBColor = {
    /** Red channel, from 0 to 255. */
    red: number;

    /** Green channel, from 0 to 255. */
    green: number;

    /** Blue channel, from 0 to 255. */
    blue: number;

    /**
     * Opacity from 0 (fully transparent) to 1 (fully opaque).
     *
     * @defaultValue 1
     */
    alpha?: number;
};
