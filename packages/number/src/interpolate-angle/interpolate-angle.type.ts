/** Arguments for `interpolateAngle`. */
export type InterpolateAngleArgumentsType = {
    /**
     * Start of the interval.
     */
    start: number;
    /**
     * End of the interval.
     */
    end: number;
    /**
     * How far to travel from `start` toward `end`. `0` is `start` and `1` is `end`.
     */
    amount: number;
    /**
     * `"radians"` or `"degrees"`.
     *
     * @defaultValue `"radians"`
     */
    unit?: "radians" | "degrees";
};
