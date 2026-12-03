import type { ObjectDiffType } from "../types/object-diff.type.js";
import { readArgumentRecord } from "../utils/argument-record.util.js";
import {
    readOwnProperty,
    writeOwnProperty,
} from "../utils/dangerous-key.util.js";
import { valuesAreEqual } from "../utils/equal.util.js";
import { isPlainObjectValue } from "../utils/value-kind.util.js";
import type { DiffObjectsArgumentsType } from "./diff-objects.type.js";

type DiffFrameType = {
    first: object;
    second: object;
};

/**
 * Builds a structural diff from `first` to `second`.
 *
 * Equal values, compared with `valuesAreEqual`, are `"unchanged"`. Plain
 * objects report added, removed, and nested keys. Arrays are compared by
 * index: the longer tail is added and the shorter tail is removed. A change
 * of kind, such as object to array or object to primitive, is `"changed"`.
 * The inputs are not mutated. The result is always an `ObjectDiffType`.
 *
 * A missing or non-object arguments value is read as a missing `first` and `second`.
 *
 * @returns The diff. It is never `undefined`.
 */
export function diffObjects(
    diffObjectsArguments: DiffObjectsArgumentsType,
): ObjectDiffType {
    const resolved =
        readArgumentRecord<DiffObjectsArgumentsType>(diffObjectsArguments);

    const includeSymbols = resolved?.includeSymbols === true;
    return diffNode({
        first: resolved?.first,
        second: resolved?.second,
        includeSymbols,
        stack: [],
    });
}

/**
 * Diffs one pair.
 *
 * A pair already on the stack is treated as unchanged so a cycle stops.
 */
function diffNode({
    first,
    second,
    includeSymbols,
    stack,
}: {
    first: unknown;
    second: unknown;
    includeSymbols: boolean;
    stack: DiffFrameType[];
}): ObjectDiffType {
    if (isOnStack({ stack, first, second })) return { kind: "unchanged" };
    if (
        valuesAreEqual({
            first,
            second,
            options: {
                includeNonEnumerable: false,
                includeSymbols,
            },
        })
    ) {
        return { kind: "unchanged" };
    }

    if (Array.isArray(first) && Array.isArray(second)) {
        return diffArrays({ first, second, includeSymbols, stack });
    }

    if (isPlainObjectValue(first) && isPlainObjectValue(second)) {
        return diffRecords({ first, second, includeSymbols, stack });
    }

    return { kind: "changed", from: first, to: second };
}

/** Whether this object pair is already being compared. */
function isOnStack({
    stack,
    first,
    second,
}: {
    stack: readonly DiffFrameType[];
    first: unknown;
    second: unknown;
}): boolean {
    if (typeof first !== "object" || first === null) return false;
    if (typeof second !== "object" || second === null) return false;

    return stack.some(
        (frame) => frame.first === first && frame.second === second,
    );
}

/**
 * Diffs two arrays by index.
 *
 * @returns An array diff, or `"changed"` when the difference is not index-shaped.
 */
function diffArrays({
    first,
    second,
    includeSymbols,
    stack,
}: {
    first: unknown[];
    second: unknown[];
    includeSymbols: boolean;
    stack: DiffFrameType[];
}): ObjectDiffType {
    if (includeSymbols && symbolsDiffer({ first, second })) {
        return { kind: "changed", from: first, to: second };
    }

    stack.push({ first, second });
    const items: Array<{ index: number; diff: ObjectDiffType }> = [];
    const shared = Math.min(first.length, second.length);
    for (let index = 0; index < shared; index += 1) {
        const diff = diffNode({
            first: first[index],
            second: second[index],
            includeSymbols,
            stack,
        });
        if (diff.kind !== "unchanged") {
            items.push({ diff, index });
        }
    }

    if (second.length > first.length) {
        for (let index = shared; index < second.length; index += 1) {
            items.push({
                diff: { kind: "added", value: second[index] },
                index,
            });
        }
    } else if (first.length > second.length) {
        for (let index = shared; index < first.length; index += 1) {
            items.push({
                diff: { kind: "removed", value: first[index] },
                index,
            });
        }
    }

    stack.pop();
    if (items.length === 0) return { kind: "changed", from: first, to: second };

    return { kind: "array", items };
}

/**
 * Diffs the own enumerable keys of two plain objects.
 *
 * @returns An object diff, or `"changed"` when symbol keys differ.
 */
function diffRecords({
    first,
    second,
    includeSymbols,
    stack,
}: {
    first: Record<string, unknown>;
    second: Record<string, unknown>;
    includeSymbols: boolean;
    stack: DiffFrameType[];
}): ObjectDiffType {
    if (includeSymbols && symbolsDiffer({ first, second })) {
        return { kind: "changed", from: first, to: second };
    }

    stack.push({ first, second });
    const properties = Object.create(null) as Record<string, ObjectDiffType>;
    for (const key of unionKeys({ first, second })) {
        const diff = diffKey({ first, second, key, includeSymbols, stack });
        if (diff.kind !== "unchanged") {
            writeOwnProperty({
                functionName: "diffObjects",
                target: properties,
                key,
                value: diff,
                prototypeKeys: "keep",
            });
        }
    }

    stack.pop();
    if (Object.keys(properties).length === 0) {
        return { kind: "changed", from: first, to: second };
    }

    return { kind: "object", properties };
}

/** Whether the enumerable symbol keys of two objects differ. */
function symbolsDiffer({
    first,
    second,
}: {
    first: object;
    second: object;
}): boolean {
    const left = enumerableSymbols(first);
    const right = enumerableSymbols(second);
    if (left.length !== right.length) return true;

    const rightSet = new Set(right);
    for (const symbol of left) {
        if (!rightSet.has(symbol)) return true;
        if (
            !valuesAreEqual({
                first: readOwnProperty({ value: first, key: symbol }),
                second: readOwnProperty({ value: second, key: symbol }),
                options: {
                    includeNonEnumerable: false,
                    includeSymbols: true,
                },
            })
        ) {
            return true;
        }
    }

    return false;
}

/**
 * Own enumerable string keys of `first`, then keys only on `second`.
 *
 * @returns The key union, without duplicates.
 */
function unionKeys({
    first,
    second,
}: {
    first: Record<string, unknown>;
    second: Record<string, unknown>;
}): string[] {
    const keys = Object.keys(first);
    const seen = new Set(keys);
    for (const key of Object.keys(second)) {
        if (!seen.has(key)) {
            keys.push(key);
        }
    }

    return keys;
}

/** Diffs one string key. */
function diffKey({
    first,
    second,
    key,
    includeSymbols,
    stack,
}: {
    first: Record<string, unknown>;
    second: Record<string, unknown>;
    key: string;
    includeSymbols: boolean;
    stack: DiffFrameType[];
}): ObjectDiffType {
    const inFirst = Object.hasOwn(first, key);
    const inSecond = Object.hasOwn(second, key);
    if (inFirst && !inSecond) {
        return {
            kind: "removed",
            value: readOwnProperty({ value: first, key }),
        };
    }

    if (!inFirst && inSecond) {
        return {
            kind: "added",
            value: readOwnProperty({ value: second, key }),
        };
    }

    return diffNode({
        first: readOwnProperty({ value: first, key }),
        second: readOwnProperty({ value: second, key }),
        includeSymbols,
        stack,
    });
}

/**
 * Enumerable own symbol keys.
 *
 * @returns The symbols, in `Object.getOwnPropertySymbols` order.
 */
function enumerableSymbols(value: object): symbol[] {
    const symbols: symbol[] = [];
    for (const symbol of Object.getOwnPropertySymbols(value)) {
        const descriptor = Object.getOwnPropertyDescriptor(value, symbol);
        if (descriptor?.enumerable === true) {
            symbols.push(symbol);
        }
    }

    return symbols;
}
