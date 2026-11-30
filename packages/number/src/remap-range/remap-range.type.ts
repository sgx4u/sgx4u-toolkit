/** Arguments for `remapRange`. */
export type RemapRangeArgumentsType = {
    /**
     * The number to map from the source range onto the target range.
     */
    value: number;
    /**
     * Start of the source range.
     */
    fromStart: number;
    /**
     * End of the source range.
     */
    fromEnd: number;
    /**
     * Start of the target range.
     */
    toStart: number;
    /**
     * End of the target range.
     */
    toEnd: number;
    /**
     * Whether to clamp `value` to the source range before mapping.
     *
     * @defaultValue `false`
     */
    clamp?: boolean;
};
