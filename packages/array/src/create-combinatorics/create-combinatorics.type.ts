import type { getCartesianProduct } from "../get-cartesian-product/get-cartesian-product.js";
import type { getCombinations } from "../get-combinations/get-combinations.js";
import type { getPairs } from "../get-pairs/get-pairs.js";
import type { getPermutations } from "../get-permutations/get-permutations.js";
import type { getPowerSet } from "../get-power-set/get-power-set.js";

/**
 * The combinatorics helpers.
 *
 * `createCombinatorics` validates `ArrayConfigType` and ignores fields these
 * functions do not read.
 */
export type CombinatoricsToolkitType = {
    /** `getCartesianProduct` as returned by `createCombinatorics`. These functions do not read the config. */
    readonly getCartesianProduct: typeof getCartesianProduct;
    /** `getCombinations` as returned by `createCombinatorics`. These functions do not read the config. */
    readonly getCombinations: typeof getCombinations;
    /** `getPairs` as returned by `createCombinatorics`. These functions do not read the config. */
    readonly getPairs: typeof getPairs;
    /** `getPermutations` as returned by `createCombinatorics`. These functions do not read the config. */
    readonly getPermutations: typeof getPermutations;
    /** `getPowerSet` as returned by `createCombinatorics`. These functions do not read the config. */
    readonly getPowerSet: typeof getPowerSet;
};
