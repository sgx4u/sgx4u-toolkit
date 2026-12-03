import {
    defaultPathDelimiter,
    prototypeKeyValues,
} from "../constants/object-options.constants.js";
import type { PrototypeKeysType } from "../types/object-config.type.js";
import { formatExpectedError } from "@sgx4u/internal";
import { readChoice } from "../utils/describe-received.util.js";

import {
    isDangerousKey,
    readOwnProperty,
    writeOwnProperty,
} from "../utils/dangerous-key.util.js";
import { readParameterRecord } from "../utils/parameter-record.util.js";
import { canonicalInteger } from "../utils/path-text.util.js";
import { isPlainObjectValue } from "../utils/value-kind.util.js";
import type {
    UnflattenArraysType,
    UnflattenObjectArgumentsType,
} from "./unflatten-object.type.js";

const unflattenFields = [
    "object",
    "delimiter",
    "arrays",
    "prototypeKeys",
] as const;

const unflattenArrayValues = ["auto", "never", "always"] as const;

type UnflattenStateType = {
    delimiter: string;
    arrays: UnflattenArraysType;
    prototypeKeys: PrototypeKeysType;
    trieNodes: WeakSet<object>;
};

/**
 * Rebuilds a nested object from a flat record of paths.
 *
 * Each own enumerable key is split on `delimiter`. The tree is built from
 * plain objects, then integer keys become arrays. `"auto"` converts a node
 * only when its keys are exactly `"0"` through `"n-1"` with no holes.
 * `"always"` converts a node whose keys are all canonical integers and keeps
 * holes. `"never"` leaves every node as an object. An empty node stays an
 * object. A dangerous segment is skipped, thrown, or written as an own data
 * property according to `prototypeKeys`. A flat key is dropped as a whole
 * when `"skip"` sees a dangerous segment, so no empty parent is left behind.
 * Leaf values are stored as-is. The input is not mutated. `null`, primitives,
 * and arrays return `undefined`.
 *
 * @throws {@link RangeError} When `delimiter`, `arrays`, or `prototypeKeys` is invalid, or a dangerous segment is rejected.
 */
export function unflattenObject(
    unflattenObjectArguments: UnflattenObjectArgumentsType,
): unknown {
    if (
        !readParameterRecord({
            value: unflattenObjectArguments,
            requiredKey: "object",
            allowedKeys: unflattenFields,
        })
    )
        return undefined;
    const state = resolveUnflattenState(unflattenObjectArguments);
    if (!isPlainObjectValue(unflattenObjectArguments.object)) return undefined;

    const root = createTrie(state);
    for (const key of Object.keys(unflattenObjectArguments.object)) {
        insertPath({
            root,
            key,
            value: unflattenObjectArguments.object[key],
            state,
        });
    }

    return finalizeNode({ value: root, state });
}

/**
 * Reads unflatten options from a recognized parameter object.
 *
 * @throws {@link RangeError} When `delimiter`, `arrays`, or `prototypeKeys` is invalid.
 */
function resolveUnflattenState(
    unflattenObjectArguments: Record<string, unknown>,
): UnflattenStateType {
    return {
        arrays: readChoice({
            functionName: "unflattenObject",
            value: unflattenObjectArguments.arrays,
            name: "arrays",
            allowed: unflattenArrayValues,
            fallback: "auto",
        }),
        delimiter: readDelimiter(unflattenObjectArguments.delimiter),
        prototypeKeys: readChoice({
            functionName: "unflattenObject",
            value: unflattenObjectArguments.prototypeKeys,
            name: "prototypeKeys",
            allowed: prototypeKeyValues,
            fallback: "skip",
        }),
        trieNodes: new WeakSet(),
    };
}

/**
 * A new null-prototype node marked as part of the path tree.
 *
 * Leaf objects are not marked, so a stored object value is not walked again.
 *
 * @param state - Unflatten options. The node is recorded on `trieNodes`.
 * @returns An empty dictionary.
 */
function createTrie(state: UnflattenStateType): Record<string, unknown> {
    const node = Object.create(null) as Record<string, unknown>;
    state.trieNodes.add(node);
    return node;
}

/**
 * Writes one flat entry into the tree.
 *
 * A later key overwrites an earlier leaf or object at the same path. A longer
 * path replaces a leaf at a shorter path.
 *
 * @throws {@link RangeError} When `prototypeKeys` is `"throw"` and a segment is dangerous.
 */
function insertPath({
    root,
    key,
    value,
    state,
}: {
    root: Record<string, unknown>;
    key: string;
    value: unknown;
    state: UnflattenStateType;
}): void {
    const segments = splitFlatKey({ key, delimiter: state.delimiter });
    if (rejectDangerousPath({ segments, prototypeKeys: state.prototypeKeys })) {
        return;
    }

    let node = root;
    for (const segment of segments.slice(0, -1)) {
        node = childTrie({ node, segment, state });
    }

    // `splitFlatKey` always returns at least one segment.
    writeOwnProperty({
        functionName: "unflattenObject",
        target: node,
        key: segments[segments.length - 1] as string,
        value,
        prototypeKeys: "keep",
    });
}

/** Copies a trie node into an ordinary object or array. */
function finalizeNode({
    value,
    state,
}: {
    value: unknown;
    state: UnflattenStateType;
}): unknown {
    const trie = readTrie({ value, state });
    if (trie === undefined) return value;

    const keys = Object.keys(trie);
    const record: Record<string, unknown> = {};
    for (const key of keys) {
        writeOwnProperty({
            functionName: "unflattenObject",
            target: record,
            key,
            value: finalizeNode({ value: trie[key], state }),
            prototypeKeys: "keep",
        });
    }

    return coerceArray({ record, keys, arrays: state.arrays });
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
            "unflattenObject",
            "delimiter",
            "a non-empty string",
            value,
        ),
    );
}

/**
 * Splits `key` on `delimiter`.
 *
 * A trailing delimiter produces an empty final segment.
 *
 * @returns The segments. A key with no separator is one segment.
 */
function splitFlatKey({
    key,
    delimiter,
}: {
    key: string;
    delimiter: string;
}): string[] {
    const segments: string[] = [];
    let start = 0;
    while (start <= key.length) {
        const found = key.indexOf(delimiter, start);
        if (found === -1) {
            segments.push(key.slice(start));
            break;
        }

        segments.push(key.slice(start, found));
        start = found + delimiter.length;
        if (start === key.length) {
            segments.push("");
            break;
        }
    }

    return segments;
}

/**
 * Applies the prototype policy to every segment of one flat key.
 *
 * @returns `true` when the whole key must be dropped.
 * @throws {@link RangeError} When `prototypeKeys` is `"throw"` and a segment is dangerous.
 */
function rejectDangerousPath({
    segments,
    prototypeKeys,
}: {
    segments: readonly string[];
    prototypeKeys: PrototypeKeysType;
}): boolean {
    for (const segment of segments) {
        if (!isDangerousKey(segment)) {
            continue;
        }

        if (prototypeKeys === "throw") {
            throw new RangeError(
                `unflattenObject: expected no dangerous key when "prototypeKeys" is "throw", but received "${segment}."`,
            );
        }

        if (prototypeKeys === "skip") return true;
    }

    return false;
}

/**
 * The trie child at `segment`, creating one when the current value is not a trie node.
 *
 * @param node - The parent trie node. It is mutated.
 */
function childTrie({
    node,
    segment,
    state,
}: {
    node: Record<string, unknown>;
    segment: string;
    state: UnflattenStateType;
}): Record<string, unknown> {
    const existing = readOwnProperty({ value: node, key: segment });
    const existingTrie = readTrie({ value: existing, state });
    if (existingTrie !== undefined) return existingTrie;

    const child = createTrie(state);
    writeOwnProperty({
        functionName: "unflattenObject",
        target: node,
        key: segment,
        value: child,
        prototypeKeys: "keep",
    });
    return child;
}

/** Reads `value` when it is a trie node created for this call. */
function readTrie({
    value,
    state,
}: {
    value: unknown;
    state: UnflattenStateType;
}): Record<string, unknown> | undefined {
    if (typeof value !== "object" || value === null) return undefined;

    return state.trieNodes.has(value)
        ? (value as Record<string, unknown>)
        : undefined;
}

/**
 * Turns `record` into an array when `arrays` asks for it.
 *
 * @param keys - The own keys of `record`, in enumeration order.
 */
function coerceArray({
    record,
    keys,
    arrays,
}: {
    record: Record<string, unknown>;
    keys: readonly string[];
    arrays: UnflattenArraysType;
}): Record<string, unknown> | unknown[] {
    if (arrays === "never" || keys.length === 0) return record;
    if (arrays === "auto") {
        if (!isDenseIndexKeys(keys)) return record;

        const dense: unknown[] = [];
        for (let index = 0; index < keys.length; index += 1) {
            dense.push(record[String(index)]);
        }

        return dense;
    }

    if (!keys.every((key) => canonicalInteger(key) !== undefined)) {
        return record;
    }

    return sparseArray({ record, keys });
}

/**
 * Whether `keys` are exactly `"0"` through `"n-1"`.
 *
 * @returns `true` when the node has no holes and no extra keys.
 */
function isDenseIndexKeys(keys: readonly string[]): boolean {
    const seen: boolean[] = [];
    seen.length = keys.length;
    for (const key of keys) {
        const index = canonicalInteger(key);
        if (
            index === undefined ||
            index >= keys.length ||
            seen[index] === true
        ) {
            return false;
        }
        seen[index] = true;
    }

    return true;
}

/** Builds an array that may contain holes. */
function sparseArray({
    record,
    keys,
}: {
    record: Record<string, unknown>;
    keys: readonly string[];
}): unknown[] {
    let maxIndex = 0;
    for (const key of keys) {
        const index = canonicalInteger(key);
        if (index !== undefined && index > maxIndex) {
            maxIndex = index;
        }
    }

    const array: unknown[] = [];
    array.length = maxIndex + 1;
    for (const key of keys) {
        // Every key is a canonical integer here, so the index always exists.
        array[canonicalInteger(key) as number] = record[key];
    }

    return array;
}
