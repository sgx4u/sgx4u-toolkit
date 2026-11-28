import type { EqualVisitType } from "../utils/equal.util.js";

export type { EqualVisitType } from "../utils/equal.util.js";

export type IsEqualWithArgumentsType = {
    first: unknown;
    second: unknown;

    /**
     * Return a boolean to decide this pair. Return `undefined` to use the
     * default deep-equality rule.
     */
    comparator: (details: EqualVisitType) => boolean | undefined;

    /**
     * Compare enumerable symbol keys.
     *
     * @defaultValue `false`
     */
    includeSymbols?: boolean;
};
