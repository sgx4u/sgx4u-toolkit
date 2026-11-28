import { forEachChild } from "../utils/child.util.js";
import { isObjectLikeValue } from "../utils/value-kind.util.js";

/**
 * Reports whether `value` is frozen all the way down.
 *
 * Primitives, including `null`, return `true`. A frozen object that holds a
 * mutable nested object returns `false`. Map and set contents are included.
 * Cycles are visited once. `WeakMap` and `WeakSet` contents cannot be read, so
 * only the container is checked. The function does not throw.
 */
export function isDeepFrozen(value: unknown): boolean {
    return isDeepFrozenNode({ value, seen: new Set() });
}

/**
 * Checks one node and its children.
 *
 * @param seen - Objects already accepted.
 */
function isDeepFrozenNode({
    value,
    seen,
}: {
    value: unknown;
    seen: Set<object>;
}): boolean {
    if (!isObjectLikeValue(value)) return typeof value !== "function";
    if (seen.has(value)) return true;
    if (!Object.isFrozen(value)) return false;

    seen.add(value);
    let frozen = true;
    forEachChild({
        value,
        visit: (child) => {
            if (frozen && !isDeepFrozenNode({ value: child, seen })) {
                frozen = false;
            }
        },
    });
    return frozen;
}
