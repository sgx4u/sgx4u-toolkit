import type { JSONValueType } from "../types/json-value.type.js";
import { isJSONValue } from "../is-json-value/is-json-value.js";
import {
    createDictionary,
    readOwnProperty,
    writeOwnProperty,
} from "./dangerous-key.util.js";
import {
    isObjectLikeValue,
    isPlainObjectValue,
    valueTag,
} from "./value-kind.util.js";

/**
 * Whether `value` is JSON data.
 *
 * `isJSONValue` rejects symbol keys on objects, cycles, holes, `NaN`,
 * infinities, bigints, functions, and `undefined`.
 */
export function isJSONData(value: unknown): value is JSONValueType {
    return isJSONValue(value);
}

/**
 * Deep-clones JSON data and plain containers.
 *
 * Primitives are returned as-is. Arrays, plain objects, and dates are copied.
 * A cycle points at the copy already in progress. Class instances other than
 * `Date` are returned as the same reference. Dangerous own keys are copied
 * with `Object.defineProperty`, so the clone does not walk `Object.prototype`.
 */
export function cloneJSONData(value: unknown): unknown {
    return cloneNode({ value, seen: new WeakMap() });
}

/**
 * Deep equality for the values JSON Patch and Merge Patch compare.
 *
 * `NaN` equals `NaN`. `+0` equals `-0`. Object key order does not matter.
 * Array order does. A cycle is compared by pairing each object once. Dates
 * compare by time value. Other non-plain objects compare by reference.
 *
 * @returns `true` when the values match.
 */
export function jsonDataAreEqual({
    first,
    second,
}: {
    first: unknown;
    second: unknown;
}): boolean {
    return valuesEqual({ first, second, seen: new WeakMap() });
}

/** Whether `value` points at one of its ancestors. */
export function containsCycle(value: unknown): boolean {
    return cycleNode({ value, ancestors: new Set(), cleared: new Set() });
}

/**
 * Copies one node.
 *
 * @param seen - Clones already started, so a cycle can point at one.
 */
function cloneNode({
    value,
    seen,
}: {
    value: unknown;
    seen: WeakMap<object, unknown>;
}): unknown {
    if (!isObjectLikeValue(value)) return value;

    const existing = seen.get(value);
    if (existing !== undefined) return existing;
    if (Array.isArray(value)) {
        const copy: unknown[] = [];
        seen.set(value, copy);
        for (let index = 0; index < value.length; index += 1) {
            if (!Object.hasOwn(value, index)) {
                continue;
            }
            copy[index] = cloneNode({ value: value[index], seen });
        }

        return copy;
    }

    if (valueTag(value) === "[object Date]") {
        const copy = new Date((value as Date).getTime());
        seen.set(value, copy);
        return copy;
    }

    if (!isPlainObjectValue(value)) return value;

    const copy = createDictionary(value);
    seen.set(value, copy);
    for (const key of Object.keys(value)) {
        writeOwnProperty({
            functionName: "cloneJSONData",
            target: copy,
            key,
            value: cloneNode({ value: readOwnProperty({ value, key }), seen }),
            prototypeKeys: "keep",
        });
    }

    return copy;
}

/**
 * Compares one pair.
 *
 * @param seen - Pairs already assumed equal while their children are compared.
 */
function valuesEqual({
    first,
    second,
    seen,
}: {
    first: unknown;
    second: unknown;
    seen: WeakMap<object, WeakMap<object, true>>;
}): boolean {
    if (first === second) return true;
    if (typeof first === "number" && typeof second === "number") {
        return Number.isNaN(first) && Number.isNaN(second);
    }

    if (isDate(first) && isDate(second)) {
        return first.getTime() === second.getTime();
    }

    if (!isObjectLikeValue(first) || !isObjectLikeValue(second)) return false;
    if (pairSeen({ seen, first, second })) return true;
    if (Array.isArray(first) || Array.isArray(second)) {
        if (!Array.isArray(first) || !Array.isArray(second)) return false;

        return arraysEqual({ first, second, seen });
    }

    if (!isPlainObjectValue(first) || !isPlainObjectValue(second)) return false;

    return objectsEqual({ first, second, seen });
}

/** Whether `value` is a `Date`. */
function isDate(value: unknown): value is Date {
    return isObjectLikeValue(value) && valueTag(value) === "[object Date]";
}

/** Records a pair and reports whether it is already being compared. */
function pairSeen({
    seen,
    first,
    second,
}: {
    seen: WeakMap<object, WeakMap<object, true>>;
    first: object;
    second: object;
}): boolean {
    let partners = seen.get(first);
    if (partners === undefined) {
        partners = new WeakMap();
        seen.set(first, partners);
    }

    if (partners.has(second)) return true;

    partners.set(second, true);
    return false;
}

/** Whether two arrays have the same length, holes, and elements. */
function arraysEqual({
    first,
    second,
    seen,
}: {
    first: readonly unknown[];
    second: readonly unknown[];
    seen: WeakMap<object, WeakMap<object, true>>;
}): boolean {
    if (first.length !== second.length) return false;

    for (let index = 0; index < first.length; index += 1) {
        if (Object.hasOwn(first, index) !== Object.hasOwn(second, index)) {
            return false;
        }

        if (
            !valuesEqual({ first: first[index], second: second[index], seen })
        ) {
            return false;
        }
    }

    return true;
}

/**
 * Whether two plain objects have the same own enumerable keys and values.
 *
 * @returns `true` when the objects match.
 */
function objectsEqual({
    first,
    second,
    seen,
}: {
    first: object;
    second: object;
    seen: WeakMap<object, WeakMap<object, true>>;
}): boolean {
    const firstKeys = Object.keys(first);
    if (firstKeys.length !== Object.keys(second).length) return false;

    for (const key of firstKeys) {
        if (!Object.hasOwn(second, key)) return false;
        if (
            !valuesEqual({
                first: readOwnProperty({ value: first, key }),
                second: readOwnProperty({ value: second, key }),
                seen,
            })
        ) {
            return false;
        }
    }

    return true;
}

/**
 * Walks `value` looking for a cycle.
 *
 * @param cleared - Nodes whose whole subtree has no cycle, so a shared node
 * is walked once instead of once per path that reaches it.
 * @returns `true` when `value` points at an ancestor.
 */
function cycleNode({
    value,
    ancestors,
    cleared,
}: {
    value: unknown;
    ancestors: Set<object>;
    cleared: Set<object>;
}): boolean {
    if (!isObjectLikeValue(value)) return false;
    if (ancestors.has(value)) return true;
    if (cleared.has(value)) return false;

    ancestors.add(value);
    let found = false;
    if (Array.isArray(value)) {
        for (let index = 0; index < value.length; index += 1) {
            if (cycleNode({ value: value[index], ancestors, cleared })) {
                found = true;
                break;
            }
        }
    } else if (isPlainObjectValue(value)) {
        for (const key of Object.keys(value)) {
            if (
                cycleNode({
                    value: readOwnProperty({ value, key }),
                    ancestors,
                    cleared,
                })
            ) {
                found = true;
                break;
            }
        }
    }

    ancestors.delete(value);
    if (!found) cleared.add(value);
    return found;
}
