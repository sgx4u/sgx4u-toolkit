import type { PredicateType } from "../types/iteratee.type.js";

export type TakeLastWhileArgumentsType<Item> = {
    /** The array to copy from. A non-array returns `undefined`. */
    array: readonly Item[];

    /**
     * Reports whether the trailing run still holds.
     *
     * Called as `predicate(item, index, array)`. The scan walks from the
     * end and stops at the first falsy result. A hole is passed as
     * `undefined`.
     */
    predicate: PredicateType<Item>;
};
