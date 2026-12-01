import {
    circularValues,
    defaultPathDelimiter,
} from "../constants/object-options.constants.js";
import type { CircularPolicyType } from "../types/object-config.type.js";
import { formatExpectedError } from "@sgx4u/internal";
import { readChoice } from "../utils/describe-received.util.js";

import {
    isDangerousKey,
    writeOwnProperty,
} from "../utils/dangerous-key.util.js";
import { readParameterRecord } from "../utils/parameter-record.util.js";
import { isPlainObjectValue } from "../utils/value-kind.util.js";
import type {
    FlattenArraysType,
    FlattenObjectArgumentsType,
} from "./flatten-object.type.js";

const flattenFields = [
    "object",
    "delimiter",
    "maxDepth",
    "arrays",
    "circular",
    "prefix",
] as const;

const flattenArrayValues = ["index", "keep"] as const;

type FlattenStateType = {
    delimiter: string;
    maxDepth: number;
    arrays: FlattenArraysType;
    circular: CircularPolicyType;
    result: Record<string, unknown>;
};

/**
 * Flattens a plain object or array into a record of leaf values.
 *
 * Keys are joined with `delimiter`. Array indexes are decimal strings when
 * `arrays` is `"index"`. `"keep"` stores each array as a value. Depth counts
 * edges. The value at the current prefix is stored when another edge would
 * pass `maxDepth`. An empty container at the root returns `{}`. A nested
 * empty plain object or empty array is stored as a value. A cycle omits the
 * edge that points back; `"throw"` raises `RangeError` instead. `"preserve"`
 * and `"replace"` omit that edge too, because the flat record cannot point
 * back. A result key of `"__proto__"`, `"prototype"`, or `"constructor"` is
 * skipped. The input is not mutated. `null` and primitives return `undefined`.
 *
 * @returns The flat record, or `undefined` when `object` is not a plain object or array.
 * @throws {@link RangeError} When `delimiter`, `maxDepth`, `arrays`, `prefix`, or `circular` is invalid, or when a cycle is rejected.
 */
export function flattenObject(
    flattenObjectArguments: FlattenObjectArgumentsType,
): Record<string, unknown> | undefined {
    if (
        !readParameterRecord({
            value: flattenObjectArguments,
            requiredKey: "object",
            allowedKeys: flattenFields,
        })
    )
        return undefined;
    const state = resolveFlattenState(flattenObjectArguments);
    const prefix = readPrefix(flattenObjectArguments.prefix);
    if (
        !isPlainObjectValue(flattenObjectArguments.object) &&
        !Array.isArray(flattenObjectArguments.object)
    ) {
        return undefined;
    }

    walkFlat({
        value: flattenObjectArguments.object,
        prefix,
        depth: 0,
        ancestors: new Set(),
        state,
    });

    return state.result;
}

/**
 * Reads flatten options from a recognized parameter object.
 *
 * @returns The normalized state and an empty result record.
 * @throws {@link RangeError} When `delimiter`, `maxDepth`, `arrays`, or `circular` is invalid.
 */
function resolveFlattenState(
    flattenObjectArguments: Record<string, unknown>,
): FlattenStateType {
    return {
        arrays: readChoice({
            functionName: "flattenObject",
            value: flattenObjectArguments.arrays,
            name: "arrays",
            allowed: flattenArrayValues,
            fallback: "index",
        }),
        circular: readChoice({
            functionName: "flattenObject",
            value: flattenObjectArguments.circular,
            name: "circular",
            allowed: circularValues,
            fallback: "skip",
        }),
        delimiter: readDelimiter(flattenObjectArguments.delimiter),
        maxDepth: readMaxDepth(flattenObjectArguments.maxDepth),
        result: {},
    };
}

/**
 * Reads `delimiter`.
 *
 * @returns A non-empty string.
 * @throws {@link RangeError} When `value` is present and is not a non-empty string.
 */
function readDelimiter(value: unknown): string {
    if (value === undefined) return defaultPathDelimiter;
    if (typeof value === "string" && value.length > 0) return value;

    throw new RangeError(
        formatExpectedError(
            "flattenObject",
            "delimiter",
            "a non-empty string",
            value,
        ),
    );
}

/**
 * Reads `maxDepth`.
 *
 * @returns A non-negative finite number, or `Infinity`.
 * @throws {@link RangeError} When `value` is present and is not a non-negative number.
 */
function readMaxDepth(value: unknown): number {
    if (value === undefined) return Number.POSITIVE_INFINITY;
    if (
        typeof value === "number" &&
        value >= 0 &&
        (Number.isFinite(value) || value === Number.POSITIVE_INFINITY)
    ) {
        return value;
    }

    throw new RangeError(
        formatExpectedError(
            "flattenObject",
            "maxDepth",
            "a non-negative number",
            value,
        ),
    );
}

/**
 * Reads `prefix`.
 *
 * @returns The prefix. An omitted option is `""`.
 * @throws {@link RangeError} When `value` is present and is not a string.
 */
function readPrefix(value: unknown): string {
    if (value === undefined) return "";
    if (typeof value === "string") return value;

    throw new RangeError(
        formatExpectedError("flattenObject", "prefix", "a string", value),
    );
}

/**
 * Walks `value` and writes leaves into the result.
 *
 * @param prefix - The key for this node. Empty only at an unprefixed root.
 * @throws {@link RangeError} When `circular` is `"throw"` and `value` is an ancestor.
 */
function walkFlat({
    value,
    prefix,
    depth,
    ancestors,
    state,
}: {
    value: unknown;
    prefix: string;
    depth: number;
    ancestors: Set<object>;
    state: FlattenStateType;
}): void {
    if (isObjectAncestor({ value, ancestors })) {
        if (state.circular === "throw") {
            throw new RangeError(
                `flattenObject: expected no cycle when "circular" is "throw", but received a value that points at an ancestor.`,
            );
        }

        return;
    }

    const expandable = readExpandable({ value, arrays: state.arrays });
    if (expandable === undefined) {
        assignFlat({ result: state.result, key: prefix, value });
        return;
    }

    const entries = childEntries(expandable);
    if (entries.length === 0) {
        if (prefix.length === 0) return;

        assignFlat({ result: state.result, key: prefix, value });
        return;
    }

    if (depth + 1 > state.maxDepth) {
        assignFlat({ result: state.result, key: prefix, value });
        return;
    }

    ancestors.add(expandable);
    for (const [key, child] of entries) {
        const nextPrefix =
            prefix.length === 0 ? key : `${prefix}${state.delimiter}${key}`;
        walkFlat({
            value: child,
            prefix: nextPrefix,
            depth: depth + 1,
            ancestors,
            state,
        });
    }

    ancestors.delete(expandable);
}

/**
 * Whether `value` is already on the path being flattened.
 *
 * @returns `true` when walking `value` would repeat an ancestor.
 */
function isObjectAncestor({
    value,
    ancestors,
}: {
    value: unknown;
    ancestors: Set<object>;
}): boolean {
    return typeof value === "object" && value !== null && ancestors.has(value);
}

/**
 * Reads `value` when it has children this flatten should walk.
 *
 * @returns The plain object, or the array when indexes are walked. Otherwise `undefined`.
 */
function readExpandable({
    value,
    arrays,
}: {
    value: unknown;
    arrays: FlattenArraysType;
}): object | undefined {
    if (Array.isArray(value)) return arrays === "index" ? value : undefined;

    return isPlainObjectValue(value) ? value : undefined;
}

/**
 * Lists the entries that become the next path segment.
 *
 * @returns Key and value pairs. Array holes are omitted.
 */
function childEntries(value: object): readonly (readonly [string, unknown])[] {
    if (Array.isArray(value)) {
        const entries: (readonly [string, unknown])[] = [];
        for (let index = 0; index < value.length; index += 1) {
            if (!Object.hasOwn(value, index)) {
                continue;
            }

            entries.push([String(index), value[index]]);
        }

        return entries;
    }

    const source = value as Record<string, unknown>;
    const entries: (readonly [string, unknown])[] = [];
    for (const key of Object.keys(source)) {
        entries.push([key, source[key]]);
    }

    return entries;
}

/**
 * Stores one leaf when its key is safe.
 *
 * @param result - The flat record. It is mutated.
 */
function assignFlat({
    result,
    key,
    value,
}: {
    result: Record<string, unknown>;
    key: string;
    value: unknown;
}): void {
    if (isDangerousKey(key)) return;

    writeOwnProperty({
        functionName: "flattenObject",
        target: result,
        key,
        value,
        prototypeKeys: "skip",
    });
}
