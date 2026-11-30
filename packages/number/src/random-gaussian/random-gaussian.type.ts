/** Arguments for `randomGaussian`. */
export type RandomGaussianArgumentsType = {
    /**
     * Center of the normal distribution.
     *
     * @defaultValue `0`
     */
    mean?: number;
    /**
     * Spread of the normal distribution. A non-positive value returns `undefined`.
     *
     * @defaultValue `1`
     */
    standardDeviation?: number;
    /**
     * Source of a float in `[0, 1)`.
     *
     * @defaultValue `Math.random`
     */
    random?: () => number;
};
