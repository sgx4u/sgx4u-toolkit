import { forEachChild } from "../utils/child.util.js";
import { isObjectLikeValue } from "../utils/value-kind.util.js";

/**
 * Reports whether a nested object points back at an ancestor.
 *
 * Arrays, plain objects, class instances, map entries, and set values are
 * walked. A shared reference that is not an ancestor returns `false`.
 * Primitives return `false`. The function does not throw.
 *
 * @example
 * const box: { self?: object } = {};
 * box.self = box;
 * hasCircularReference(box);
 */
export function hasCircularReference(value: unknown): boolean {
    return hasCycle({ value, ancestors: new Set(), cleared: new Set() });
}

/**
 * Walks `value` and reports an ancestor match.
 *
 * @param cleared - Nodes whose whole subtree has no cycle, so a shared node
 * is walked once instead of once per path that reaches it.
 * @returns `true` when this node starts or contains a cycle.
 */
function hasCycle({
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
    forEachChild({
        value,
        visit: (child) => {
            if (!found && hasCycle({ value: child, ancestors, cleared })) {
                found = true;
            }
        },
    });
    ancestors.delete(value);
    if (!found) cleared.add(value);
    return found;
}
