import type { IterateeType } from "../types/iteratee.type.js";

export type GroupByArgumentsType<Item> = {
    /** Items to group. */
    array: readonly Item[];
    /** Property key or function that chooses the group. */
    by: IterateeType<Item>;
    /**
     * When `true`, the result is a `Map` keyed by the original `by` result.
     * Otherwise the result is a record keyed by `String(key)`.
     * @defaultValue false
     */
    asMap?: boolean;
};
