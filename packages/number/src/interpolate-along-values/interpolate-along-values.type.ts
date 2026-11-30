/** Arguments for `interpolateAlongValues`. */
export type InterpolateAlongValuesArgumentsType = {
    /**
     * The points of the path, in order. At least two finite numbers.
     */
    values: readonly number[];
    /**
     * Position along the path. `0` is the first point and `1` is the last.
     */
    amount: number;
};
