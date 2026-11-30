/** Arguments for `createSeededRandom`. */
export type CreateSeededRandomArgumentsType = {
    /**
     * Numeric or string seed. The same seed repeats the same sequence.
     */
    seed: number | string;
};

/** Arguments for the integer helper returned by `createSeededRandom`. */
export type SeededRandomIntegerArgumentsType = {
    /** Inclusive lower bound. */
    lower: number;
    /** Upper bound. Included when `includeUpper` is true. */
    upper: number;
    /**
     * Whether `upper` is a possible result.
     *
     * @defaultValue `true`
     */
    includeUpper?: boolean;
};

/** Arguments for the float helper returned by `createSeededRandom`. */
export type SeededRandomNumberArgumentsType = {
    /** Inclusive lower bound. */
    lower: number;
    /** Upper bound. Excluded unless `includeUpper` is true. */
    upper: number;
    /**
     * Whether `upper` is a possible result.
     *
     * @defaultValue `false`
     */
    includeUpper?: boolean;
};

/** Deterministic helpers returned by `createSeededRandom`. */
export type SeededRandomType = {
    /** The next float in `[0, 1)`. */
    random: () => number;
    /** The next integer in the range. */
    randomInteger: (
        seededRandomIntegerArguments: SeededRandomIntegerArgumentsType,
    ) => number;
    /** The next float in the range. */
    randomNumber: (
        seededRandomNumberArguments: SeededRandomNumberArgumentsType,
    ) => number;
};
