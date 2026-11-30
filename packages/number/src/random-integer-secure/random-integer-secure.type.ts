/** Arguments for `randomIntegerSecure`. */
export type RandomIntegerSecureArgumentsType = {
    /**
     * Inclusive lower bound. Must be an integer.
     */
    lower: number;
    /**
     * Upper bound. Included when `includeUpper` is true.
     */
    upper: number;
    /**
     * Whether `upper` is a possible result.
     *
     * @defaultValue `true`
     */
    includeUpper?: boolean;
};
