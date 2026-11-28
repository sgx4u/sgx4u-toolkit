import {
    circularValues,
    defaultPathDelimiter,
} from "../constants/object-options.constants.js";
import type { CircularPolicyType } from "../types/object-config.type.js";
import {
    describeReceived,
    readChoice,
} from "../utils/describe-received.util.js";
import {
    isDangerousKey,
    writeOwnProperty,
} from "../utils/dangerous-key.util.js";
import { readParameterRecord } from "../utils/parameter-record.util.js";
import { isPlainObjectValue } from "../utils/value-kind.util.js";
import type {
    FlattenArraysType,
    FlattenObjectParamsType,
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
 * @throws {RangeError} When `delimiter`, `maxDepth`, `arrays`, `prefix`, or `circular` is invalid, or when a cycle is rejected.
 */
export function flattenObject(
    params: FlattenObjectParamsType,
): Record<string, unknown> | undefined {
    if (
        !readParameterRecord({
            value: params,
            requiredKey: "object",
            allowedKeys: flattenFields,
        })
    )
        return undefined;
    const state = resolveFlattenState(params);
    const prefix = readPrefix(params.prefix);
    if (!isPlainObjectValue(params.object) && !Array.isArray(params.object))
        return undefined;
    walkFlat({
        value: params.object,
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
 * @throws {RangeError} When `delimiter`, `maxDepth`, `arrays`, or `circular` is invalid.
 */
function resolveFlattenState(
    params: Record<string, unknown>,
): FlattenStateType {
    return {
        arrays: readChoice({
            value: params.arrays,
            name: "arrays",
            allowed: flattenArrayValues,
            fallback: "index",
        }),
        circular: readChoice({
            value: params.circular,
            name: "circular",
            allowed: circularValues,
            fallback: "skip",
        }),
        delimiter: readDelimiter(params.delimiter),
        maxDepth: readMaxDepth(params.maxDepth),
        result: {},
    };
}

/**
 * Reads `delimiter`.
 *
 * @returns A non-empty string.
 * @throws {RangeError} When `value` is present and is not a non-empty string.
 */
function readDelimiter(value: unknown): string {
    if (value === undefined) return defaultPathDelimiter;
    if (typeof value === "string" && value.length > 0) return value;
    throw new RangeError(
        `\`delimiter\` must be a non-empty string; received ${describeReceived(value)}.`,
    );
}

/**
 * Reads `maxDepth`.
 *
 * @returns A non-negative finite number, or `Infinity`.
 * @throws {RangeError} When `value` is present and is not a non-negative number.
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
        `\`maxDepth\` must be a non-negative number; received ${describeReceived(value)}.`,
    );
}

/**
 * Reads `prefix`.
 *
 * @returns The prefix. An omitted option is `""`.
 * @throws {RangeError} When `value` is present and is not a string.
 */
function readPrefix(value: unknown): string {
    if (value === undefined) return "";
    if (typeof value === "string") return value;
    throw new RangeError(
        `\`prefix\` must be a string; received ${describeReceived(value)}.`,
    );
}

/**
 * Walks `value` and writes leaves into the result.
 *
 * @param prefix - The key for this node. Empty only at an unprefixed root.
 * @throws {RangeError} When `circular` is `"throw"` and `value` is an ancestor.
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
                '`circular` is "throw" and a nested value points at an ancestor.',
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
    writeOwnProperty({ target: result, key, value, prototypeKeys: "skip" });
}
