import type { EqualsType } from "../types/equals.type.js";
import type { IsSupersetParamsType } from "./is-superset.type.js";
import { membershipFrom, sameValueZero } from "../utils/equality.util.js";
import { readArray, readParams } from "../utils/params.util.js";

/**
 * Reports whether `array` contains every item of `of`.
 *
 * An empty `of` is contained by any array, including an empty one.
 * Multiplicity is ignored. The function never throws. A non-array, or an
 * `equals` that is not a function, returns `false`.
 */
export function isSuperset<Item>(params: IsSupersetParamsType<Item>): boolean;
export function isSuperset(params: unknown): boolean;
export function isSuperset(params: unknown): boolean {
    const resolved = readParams<IsSupersetParamsType<unknown>>(params);
    if (resolved === undefined) return false;
    const equals = readEquals<unknown>(resolved.equals);
    const array = readArray<unknown>(resolved.array);
    const of = readArray<unknown>(resolved.of);
    if (equals === undefined || array === undefined || of === undefined)
        return false;
    const members = membershipFrom({ array, equals });
    for (let index = 0; index < of.length; index += 1) {
        if (!members.has(of[index] as unknown)) return false;
    }
    return true;
}

/**
 * Reads `equals` without throwing.
 *
 * @returns The comparer, or `undefined` when it is not a function.
 */
function readEquals<Item>(equals: unknown): EqualsType<Item> | undefined {
    if (equals === undefined) return sameValueZero;
    if (typeof equals !== "function") return undefined;
    return equals as EqualsType<Item>;
}
