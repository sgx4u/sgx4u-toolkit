import type { IterateeType } from "../types/iteratee.type.js";

export type CountByArgumentsType<Item> = {
    array: readonly Item[];
    /** Property key or function that chooses the bucket. */
    by: IterateeType<Item>;
};
