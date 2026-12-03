import type { JSONPatchOperationType } from "../types/json-patch.type.js";
import { formatExpectedError } from "@sgx4u/internal";

import { isPlainObjectValue } from "./value-kind.util.js";
import { parseJSONPointerText } from "./path-text.util.js";

const patchOperations = [
    "add",
    "remove",
    "replace",
    "move",
    "copy",
    "test",
] as const;

/**
 * Why `value` is not an RFC 6902 patch, or `undefined` when it is well formed.
 *
 * The function does not throw.
 *
 * @param value - The candidate patch.
 * @returns An error message, or `undefined` when every operation is well formed.
 */
export function jsonPatchIssue(
    value: unknown,
    functionName: string,
): string | undefined {
    if (!Array.isArray(value)) {
        return formatExpectedError(
            functionName,
            "patch",
            "an RFC 6902 patch",
            value,
        );
    }

    for (let index = 0; index < value.length; index += 1) {
        if (!isOperation(value[index])) {
            return formatExpectedError(
                functionName,
                `patch[${index}]`,
                "an RFC 6902 operation",
                value[index],
            );
        }
    }

    return undefined;
}

/**
 * Copies `value` into JSON Patch operations.
 *
 * Call this only after `jsonPatchIssue` has returned `undefined`.
 *
 * @param value - A well-formed patch array.
 */
export function readJSONPatchOperations(
    value: readonly unknown[],
): JSONPatchOperationType[] {
    const operations: JSONPatchOperationType[] = [];
    for (const item of value) {
        operations.push(toOperation(item));
    }

    return operations;
}

/**
 * Whether one value is a well-formed operation.
 *
 * @param value - The candidate operation.
 */
function isOperation(value: unknown): boolean {
    if (
        !isPlainObjectValue(value) ||
        !isPatchOperation(value.op) ||
        !isPointer(value.path)
    ) {
        return false;
    }

    if (
        (value.op === "add" || value.op === "replace" || value.op === "test") &&
        !Object.hasOwn(value, "value")
    ) {
        return false;
    }

    return (
        (value.op !== "move" && value.op !== "copy") || isPointer(value.from)
    );
}

/**
 * Copies one validated operation.
 *
 * @param value - A well-formed operation object.
 * @returns The operation, without extra fields.
 */
function toOperation(value: unknown): JSONPatchOperationType {
    const source = value as Record<string, unknown>;
    const operation: JSONPatchOperationType = {
        op: source.op as JSONPatchOperationType["op"],
        path: source.path as string,
    };
    if (typeof source.from === "string") {
        operation.from = source.from;
    }

    if (Object.hasOwn(source, "value")) {
        operation.value = source.value;
    }

    return operation;
}

/**
 * Whether `value` is one of the six operation names.
 *
 * @param value - The `op` field.
 */
function isPatchOperation(
    value: unknown,
): value is JSONPatchOperationType["op"] {
    return (
        typeof value === "string" &&
        patchOperations.some((operation) => operation === value)
    );
}

/**
 * Whether `value` is an RFC 6901 pointer.
 *
 * @returns `true` when the text is empty or a pointer that starts with `/`.
 */
function isPointer(value: unknown): value is string {
    return (
        typeof value === "string" && parseJSONPointerText(value) !== undefined
    );
}
