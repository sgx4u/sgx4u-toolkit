import type { PredicateType } from "../types/iteratee.type.js";

export type TakeWhileArgumentsType<Item> = {
    array: readonly Item[];

    /**
     * Reports whether the leading run still holds.
     *
     * Called as `predicate(item, index, array)`. The first falsy result
     * stops the copy. A hole is passed as `undefined`.
     */
    predicate: PredicateType<Item>;
};
