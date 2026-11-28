/** @typeParam Accumulator - The accumulator type. */
export type TransformObjectArgumentsType<Accumulator> = {
    /**
     * The value to reduce.
     *
     * A value that is not a plain object returns `undefined`.
     */
    object: unknown;
    /**
     * Combines one own enumerable string key into the accumulator.
     *
     * Called as `transformer(accumulator, value, key, object)` in insertion
     * order. The caller owns `accumulator`; this function does not copy it.
     */
    transformer: (
        accumulator: Accumulator,
        value: unknown,
        key: string,
        object: Record<string, unknown>,
    ) => Accumulator;
    /** The accumulator passed to the first key. */
    initial: Accumulator;
};
