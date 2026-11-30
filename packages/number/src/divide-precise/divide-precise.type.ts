/** Arguments for `dividePrecise`. */
export type DividePreciseArgumentsType = {
    /**
     * The dividend.
     */
    first: number;
    /**
     * The divisor. `0` and `-0` return `undefined`.
     */
    second: number;
};
