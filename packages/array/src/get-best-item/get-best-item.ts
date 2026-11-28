import type { GetBestItemParamsType } from "./get-best-item.type.js";
import { assertFunction } from "../utils/iteratee.util.js";
import { readArray, readParams } from "../utils/params.util.js";

/**
 * Returns the item that wins a left-to-right comparison.
 *
 * The first item is the champion. Each later item replaces it when
 * `isBetter(candidate, champion)` is true. An empty array returns
 * `undefined`. A value that is not a params object, or whose `array` is not
 * an array, returns `undefined`.
 *
 * @returns The winning item, or `undefined` when there is nothing to compare.
 * @throws {@link TypeError} When `isBetter` is not a function.
 */
export function getBestItem<Item>(
    params: GetBestItemParamsType<Item>,
): Item | undefined;
export function getBestItem(input: unknown): unknown;
export function getBestItem(input: unknown): unknown {
    const params = readParams<GetBestItemParamsType<unknown>>(input);
    if (params === undefined) return undefined;
    const array = readArray(params.array);
    if (array === undefined) return undefined;
    assertFunction({ name: "isBetter", value: params.isBetter });
    if (array.length === 0) return undefined;
    const isBetter = params.isBetter as (
        candidate: unknown,
        champion: unknown,
    ) => boolean;
    let champion = array[0] as unknown;
    for (let index = 1; index < array.length; index += 1) {
        const candidate = array[index] as unknown;
        if (isBetter(candidate, champion)) {
            champion = candidate;
        }
    }
    return champion;
}
