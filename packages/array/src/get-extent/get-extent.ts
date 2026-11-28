import type { ExtentType, GetExtentParamsType } from "./get-extent.type.js";
import { assertIteratee } from "../utils/iteratee.util.js";
import { readFiniteNumbers } from "../utils/numbers.util.js";
import { readArray, readParams } from "../utils/params.util.js";

/**
 * Returns the first minimum item and the first maximum item.
 *
 * Ties keep the earlier item. When `by` is set, comparison uses the finite
 * numbers `by` returns and the result is still the items. When `by` is
 * omitted, the items are compared with `<` and `>` and non-numbers do not
 * throw.
 *
 * An empty array returns `undefined`. A value that is not a params object,
 * or whose `array` is not an array, returns `undefined`.
 *
 * @returns `{ min, max }`, or `undefined` when there is nothing to compare.
 * @throws {@link TypeError} When `by` is set and is not an iteratee, or when `by` is set and an item's number is not finite.
 */
export function getExtent<Item>(
    params: GetExtentParamsType<Item>,
): ExtentType<Item> | undefined;
export function getExtent(input: unknown): ExtentType<unknown> | undefined;
export function getExtent(input: unknown): ExtentType<unknown> | undefined {
    const params = readParams<GetExtentParamsType<unknown>>(input);
    if (params === undefined) return undefined;
    const array = readArray(params.array);
    if (array === undefined || array.length === 0) return undefined;
    if (params.by === undefined) return extentOfItems(array);
    assertIteratee({ name: "by", value: params.by });
    const samples = readFiniteNumbers({ array, by: params.by });
    const first = samples[0];
    if (first === undefined) return undefined;
    let minimum = first;
    let maximum = first;
    for (let index = 1; index < samples.length; index += 1) {
        const candidate = samples[index];
        if (candidate === undefined) {
            continue;
        }
        if (candidate.value < minimum.value) {
            minimum = candidate;
        }
        if (candidate.value > maximum.value) {
            maximum = candidate;
        }
    }
    return { min: minimum.item, max: maximum.item };
}

/**
 * @param array - A non-empty array.
 */
function extentOfItems(array: readonly unknown[]): ExtentType<unknown> {
    let minimum = array[0] as unknown;
    let maximum = minimum;
    for (let index = 1; index < array.length; index += 1) {
        const candidate = array[index] as unknown;
        if (isLess({ candidate, champion: minimum })) {
            minimum = candidate;
        }
        if (isGreater({ candidate, champion: maximum })) {
            maximum = candidate;
        }
    }
    return { min: minimum, max: maximum };
}

/**
 * @returns `true` when `candidate < champion`.
 */
function isLess({
    candidate,
    champion,
}: {
    candidate: unknown;
    champion: unknown;
}): boolean {
    return (candidate as number) < (champion as number);
}

/**
 * @returns `true` when `candidate > champion`.
 */
function isGreater({
    candidate,
    champion,
}: {
    candidate: unknown;
    champion: unknown;
}): boolean {
    return (candidate as number) > (champion as number);
}
