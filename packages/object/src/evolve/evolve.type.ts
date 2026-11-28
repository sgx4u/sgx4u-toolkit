/** A function applied to one property, or nested rules for a plain object. */
export type EvolveRuleType =
    ((value: unknown) => unknown) | { readonly [key: string]: EvolveRuleType };

export type EvolveArgumentsType = {
    /**
     * The value to evolve.
     *
     * A value that is not a plain object returns `undefined`.
     */
    object: unknown;
    /**
     * Functions and nested plain objects, keyed like `object`.
     *
     * A listed key that is missing from `object` is skipped.
     */
    transformations: EvolveRuleType;
};
