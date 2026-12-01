import { circularValues } from "../constants/object-options.constants.js";
import type { CircularPolicyType } from "../types/object-config.type.js";
import { forEachChild } from "./child.util.js";
import { readChoice } from "./describe-received.util.js";
import { readParameterRecord } from "./parameter-record.util.js";
import { isObjectLikeValue } from "./value-kind.util.js";

const lockFields = ["value", "circular"] as const;

/**
 * Reads a lock argument as data, or as options when `circular` is present.
 *
 * Options require a plain object that owns `value`, owns `circular`, and
 * owns no other string key. `readParameterRecord` enforces that key set.
 *
 * @throws {@link RangeError} When the options form has an unknown `circular` value.
 */
export function resolveLockArgument(
    input: unknown,
    functionName: string,
): {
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
                functionName,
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
 * @throws {@link RangeError} When `circular` is `"throw"` and a cycle is found.
 */
export function lockObjectGraph({
    value,
    circular,
    lock,
    functionName,
}: {
    value: unknown;
    circular: CircularPolicyType;
    lock: (target: object) => object;
    functionName: string;
}): void {
    if (circular === "throw") {
        assertAcyclic({ value, ancestors: new Set(), functionName });
    }

    lockNode({ value, seen: new Set(), lock });
}

/**
 * Rejects a value that points at an ancestor.
 *
 * @throws {@link RangeError} When `value` is already on the path.
 */
function assertAcyclic({
    value,
    ancestors,
    functionName,
}: {
    value: unknown;
    ancestors: Set<object>;
    functionName: string;
}): void {
    if (!isObjectLikeValue(value)) return;
    if (ancestors.has(value)) {
        throw new RangeError(
            `${functionName}: expected no cycle when "circular" is "throw", but received a value that points at an ancestor.`,
        );
    }

    ancestors.add(value);
    forEachChild({
        value,
        visit: (child) => {
            assertAcyclic({ value: child, ancestors, functionName });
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
