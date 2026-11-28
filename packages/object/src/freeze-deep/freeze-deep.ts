import { circularValues } from "../constants/object-options.constants.js";
import type { CircularPolicyType } from "../types/object-config.type.js";
import { forEachChild } from "../utils/child.util.js";
import { readChoice } from "../utils/describe-received.util.js";
import { readParameterRecord } from "../utils/parameter-record.util.js";
import { isObjectLikeValue } from "../utils/value-kind.util.js";

const lockFields = ["value", "circular"] as const;

/**
 * Freezes `value` and every nested object.
 *
 * Pass a value, or `{ value, circular }` when `circular` is an own key.
 * `{ value: something }` alone is data: the object that owns `value` is
 * frozen. Map and set contents are frozen. Cycles are visited once. The
 * same reference is returned. Primitives and functions are returned as-is.
 * The only mutation is the freeze itself.
 *
 * @param value - A value, or the options object.
 * @throws {RangeError} When `circular` is unknown, or when `circular` is `"throw"` and a cycle is found.
 */
export function freezeDeep(value: unknown): unknown {
    const resolved = resolveLockArgument(value);
    lockObjectGraph({
        value: resolved.target,
        circular: resolved.circular,
        lock: Object.freeze,
    });

    return resolved.target;
}

/**
 * Reads a lock argument as data, or as options when `circular` is present.
 *
 * Options require a plain object that owns `value`, owns `circular`, and
 * owns no other string key. `readParameterRecord` enforces that key set.
 *
 * @throws {RangeError} When the options form has an unknown `circular` value.
 */
export function resolveLockArgument(input: unknown): {
    circular: CircularPolicyType;
    target: unknown;
} {
    const record = readParameterRecord({
        value: input,
        requiredKey: "value",
        allowedKeys: lockFields,
    });
    if (record !== undefined && Object.hasOwn(record, "circular")) {
        return {
            circular: readChoice({
                value: record.circular,
                name: "circular",
                allowed: circularValues,
                fallback: "preserve",
            }),
            target: record.value,
        };
    }

    return { circular: "preserve", target: input };
}

/**
 * Applies `lock` to `value` and to every object `forEachChild` can see.
 *
 * A cycle is visited once. `"throw"` checks the graph first and leaves it
 * unchanged when a cycle is present. `"preserve"`, `"skip"`, and `"replace"`
 * lock the cycle node once.
 *
 * @throws {RangeError} When `circular` is `"throw"` and a cycle is found.
 */
export function lockObjectGraph({
    value,
    circular,
    lock,
}: {
    value: unknown;
    circular: CircularPolicyType;
    lock: (target: object) => object;
}): void {
    if (circular === "throw") {
        assertAcyclic({ value, ancestors: new Set() });
    }

    lockNode({ value, seen: new Set(), lock });
}

/**
 * Rejects a value that points at an ancestor.
 *
 * @throws {RangeError} When `value` is already on the path.
 */
function assertAcyclic({
    value,
    ancestors,
}: {
    value: unknown;
    ancestors: Set<object>;
}): void {
    if (!isObjectLikeValue(value)) return;
    if (ancestors.has(value)) {
        throw new RangeError(
            "`circular` blocked a cycle. The value points at an ancestor.",
        );
    }

    ancestors.add(value);
    forEachChild({
        value,
        visit: (child) => {
            assertAcyclic({ value: child, ancestors });
        },
    });
    ancestors.delete(value);
}

/**
 * Locks one node and its children.
 *
 * @param seen - Objects already locked.
 */
function lockNode({
    value,
    seen,
    lock,
}: {
    value: unknown;
    seen: Set<object>;
    lock: (target: object) => object;
}): void {
    if (!isObjectLikeValue(value) || seen.has(value)) return;

    seen.add(value);
    lock(value);
    forEachChild({
        value,
        visit: (child) => {
            lockNode({ value: child, seen, lock });
        },
    });
}
