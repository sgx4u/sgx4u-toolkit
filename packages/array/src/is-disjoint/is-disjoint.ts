import type { EqualsType } from "../types/equals.type.js";
import type { IsDisjointParamsType } from "./is-disjoint.type.js";
import { membershipFrom, sameValueZero } from "../utils/equality.util.js";
import { readArray, readParams } from "../utils/params.util.js";

/**
 * Reports whether two arrays share no item.
 *
 * Empty arrays are disjoint. The function never throws. A non-array, or an
 * `equals` that is not a function, returns `false`. `NaN` matches `NaN` by
 * default, so `[NaN]` and `[NaN]` are not disjoint.
 */
export function isDisjoint<Item>(params: IsDisjointParamsType<Item>): boolean;
export function isDisjoint(params: unknown): boolean;
export function isDisjoint(params: unknown): boolean {
    const resolved = readParams<IsDisjointParamsType<unknown>>(params);
    if (resolved === undefined) return false;
    const equals = readEquals<unknown>(resolved.equals);
    const first = readArray<unknown>(resolved.first);
    const second = readArray<unknown>(resolved.second);
    if (equals === undefined || first === undefined || second === undefined)
        return false;
    const members = membershipFrom({ array: second, equals });
    for (let index = 0; index < first.length; index += 1) {
        if (members.has(first[index] as unknown)) return false;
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
