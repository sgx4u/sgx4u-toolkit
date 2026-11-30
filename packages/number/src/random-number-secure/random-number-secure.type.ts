/** Arguments for `randomNumberSecure`. */
export type RandomNumberSecureArgumentsType = {
    /**
     * Inclusive lower bound.
     */
    lower: number;
    /**
     * Upper bound. Excluded unless `includeUpper` is true.
     */
    upper: number;
    /**
     * Whether `upper` is a possible result.
     *
     * @defaultValue `false`
     */
    includeUpper?: boolean;
};
