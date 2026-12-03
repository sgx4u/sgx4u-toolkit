import type { PrototypeKeysType } from "../types/object-config.type.js";
import type { PathSegmentType } from "../types/path.type.js";
import {
    copyEnumerableProperties,
    isDangerousKey,
    readOwnProperty,
    writeOwnProperty,
} from "./dangerous-key.util.js";
import { arrayIndexFromSegment } from "./path-text.util.js";
import {
    isBinaryContainer,
    isMapValue,
    isObjectLikeValue,
    isSetValue,
    isWeakMapValue,
    isWeakSetValue,
} from "./value-kind.util.js";

/**
 * A path read.
 *
 * `found` is `false` when a segment is missing, the walk hits a primitive,
 * or a dangerous key is not kept.
 */
export type PathLookupType = {
    found: boolean;
    value: unknown;
};

/**
 * An immutable path edit.
 *
 * `changed` is `false` when the result is the same reference as the input.
 */
export type PathEditType = {
    result: unknown;
    changed: boolean;
};

/**
 * Reads `segments` from `root`.
 *
 * Own properties are required unless `inherited` is true. A hole in a sparse
 * array is missing. Dangerous keys are missing unless `prototypeKeys` is
 * `"keep"`, and even then only an own data property matches.
 *
 * @param segments - Segments from the root. An empty list returns `root`.
 * @param inherited - When true, inherited properties count for ordinary keys.
 * @param prototypeKeys - How dangerous keys are read. `"throw"` is treated as `"skip"` because readers do not throw.
 * @returns Whether the path was found, and the value when it was.
 */
export function readPathSegments({
    root,
    segments,
    inherited,
    prototypeKeys,
}: {
    root: unknown;
    segments: readonly PathSegmentType[];
    inherited: boolean;
    prototypeKeys: PrototypeKeysType;
}): PathLookupType {
    let current = root;
    for (const segment of segments) {
        if (!isObjectLikeValue(current)) {
            return { found: false, value: undefined };
        }

        const step = readSegment({
            current,
            segment,
            inherited,
            prototypeKeys,
        });
        if (!step.found) return { found: false, value: undefined };

        current = step.value;
    }

    return { found: true, value: current };
}

/**
 * Returns a new value with `value` stored at `segments`.
 *
 * Ancestors on the path are copied. Unchanged subtrees keep their references.
 * A missing parent is created: a following integer segment creates an array,
 * and any other segment creates an ordinary object. The input is not mutated.
 *
 * @param root - The value to copy. A primitive root is replaced when segments are non-empty.
 * @param segments - Segments from the root. An empty list returns `value`.
 * @param prototypeKeys - How dangerous keys are written.
 * @param owned - Containers that an earlier call in the same batch copied or
 * created. They are edited in place, so a batch of writes copies each
 * ancestor once instead of once per write. Omit it for a single write.
 * @throws {@link RangeError} When `prototypeKeys` is `"throw"` and a segment is dangerous.
 */
export function setPathSegments({
    root,
    segments,
    value,
    prototypeKeys,
    functionName,
    owned,
}: {
    root: unknown;
    segments: readonly PathSegmentType[];
    value: unknown;
    prototypeKeys: PrototypeKeysType;
    functionName: string;
    owned?: WeakSet<object>;
}): PathEditType {
    return writeSegments({
        current: root,
        segments,
        index: 0,
        value,
        prototypeKeys,
        functionName,
        mode: "set",
        owned,
        nullPrototype:
            isObjectLikeValue(root) && Object.getPrototypeOf(root) === null,
    });
}

/**
 * Returns a new value with the last segment removed.
 *
 * When the parent is an array and the last segment is an index, the index is
 * spliced out and later items shift. A missing path returns `root`.
 *
 * @param prototypeKeys - How dangerous keys are treated.
 * @throws {@link RangeError} When `prototypeKeys` is `"throw"` and a segment is dangerous.
 */
export function unsetPathSegments({
    root,
    segments,
    prototypeKeys,
    functionName,
}: {
    root: unknown;
    segments: readonly PathSegmentType[];
    prototypeKeys: PrototypeKeysType;
    functionName: string;
}): PathEditType {
    if (segments.length === 0) return { result: root, changed: false };

    return writeSegments({
        functionName,
        current: root,
        segments,
        index: 0,
        value: undefined,
        prototypeKeys,
        mode: "unset",
        owned: undefined,
        nullPrototype:
            isObjectLikeValue(root) && Object.getPrototypeOf(root) === null,
    });
}

/**
 * Reads one segment.
 *
 * @param current - The parent value. It is object-like.
 * @param inherited - Whether ordinary inherited keys count.
 * @param prototypeKeys - How a dangerous key is read.
 */
function readSegment({
    current,
    segment,
    inherited,
    prototypeKeys,
}: {
    current: object;
    segment: PathSegmentType;
    inherited: boolean;
    prototypeKeys: PrototypeKeysType;
}): PathLookupType {
    if (isDangerousKey(segment) && prototypeKeys !== "keep") {
        return { found: false, value: undefined };
    }

    const numericIndex = arrayIndexFromSegment(segment);
    if (Array.isArray(current) && numericIndex !== undefined) {
        if (!Object.hasOwn(current, numericIndex)) {
            return { found: false, value: undefined };
        }

        return { found: true, value: current[numericIndex] };
    }

    if (isDangerousKey(segment)) {
        if (!Object.hasOwn(current, segment)) {
            return { found: false, value: undefined };
        }

        return {
            found: true,
            value: readOwnProperty({ value: current, key: segment }),
        };
    }

    const present = inherited
        ? segment in current
        : Object.hasOwn(current, segment);
    if (!present) return { found: false, value: undefined };

    return {
        found: true,
        value: (current as Record<PropertyKey, unknown>)[segment],
    };
}

/**
 * Sets or unsets `segments` starting at `index`.
 *
 * @param prototypeKeys - How dangerous keys are written.
 * @param mode - `"set"` writes `value`. `"unset"` removes the last segment.
 * @throws {@link RangeError} When a dangerous key is rejected.
 */
function writeSegments({
    current,
    segments,
    index,
    value,
    prototypeKeys,
    functionName,
    mode,
    owned,
    nullPrototype,
}: {
    current: unknown;
    segments: readonly PathSegmentType[];
    index: number;
    value: unknown;
    prototypeKeys: PrototypeKeysType;
    functionName: string;
    mode: "set" | "unset";
    owned: WeakSet<object> | undefined;
    nullPrototype: boolean;
}): PathEditType {
    if (index >= segments.length) {
        return { result: value, changed: !Object.is(current, value) };
    }

    const segment = segments[index] as PathSegmentType;
    if (isDangerousKey(segment)) {
        if (prototypeKeys === "throw") {
            throw new RangeError(
                `${functionName}: expected no dangerous key when "prototypeKeys" is "throw", but received "${String(segment)}".`,
            );
        }

        if (prototypeKeys === "skip") {
            return { result: current, changed: false };
        }
    }

    const isLast = index === segments.length - 1;
    const numericIndex = arrayIndexFromSegment(segment);
    if (Array.isArray(current) && numericIndex !== undefined) {
        return writeArrayIndex({
            functionName,
            current,
            segments,
            index,
            numericIndex,
            value,
            prototypeKeys,
            mode,
            owned,
            isLast,
        });
    }

    if (isPropertyRecord(current)) {
        return writeObjectKey({
            current,
            segments,
            index,
            segment,
            value,
            prototypeKeys,
            functionName,
            mode,
            owned,
            isLast,
        });
    }

    if (mode === "unset") return { result: current, changed: false };

    const created =
        numericIndex !== undefined ? [] : emptyRecord(nullPrototype);
    owned?.add(created);
    return writeSegments({
        functionName,
        current: created,
        segments,
        index,
        value,
        prototypeKeys,
        mode,
        owned,
        nullPrototype,
    });
}

/**
 * An empty object with the prototype kind requested by the parent.
 *
 * A null-prototype parent keeps new dictionaries null-prototype, so a later
 * assignment cannot walk `Object.prototype`.
 */
function emptyRecord(nullPrototype: boolean): object {
    if (nullPrototype) return Object.create(null) as object;

    return {};
}

/**
 * Edits an array index.
 *
 * @param current - The parent array. It is not mutated.
 * @param index - The index of `numericIndex` in `segments`.
 * @param prototypeKeys - How dangerous keys are written below this index.
 * @param mode - `"set"` or `"unset"`.
 * @returns The edited array, or the same array when nothing changed.
 */
function writeArrayIndex({
    current,
    segments,
    index,
    numericIndex,
    value,
    prototypeKeys,
    functionName,
    mode,
    owned,
    isLast,
}: {
    current: unknown[];
    segments: readonly PathSegmentType[];
    index: number;
    numericIndex: number;
    value: unknown;
    prototypeKeys: PrototypeKeysType;
    functionName: string;
    mode: "set" | "unset";
    owned: WeakSet<object> | undefined;
    isLast: boolean;
}): PathEditType {
    if (mode === "unset" && isLast) {
        if (numericIndex >= current.length) {
            return { result: current, changed: false };
        }

        const copy = current.slice();
        copy.splice(numericIndex, 1);

        return { result: copy, changed: true };
    }

    const hasIndex = Object.hasOwn(current, numericIndex);
    const childCurrent = hasIndex ? current[numericIndex] : undefined;
    const child = isLast
        ? {
              result: value,
              changed: !(hasIndex && Object.is(childCurrent, value)),
          }
        : writeSegments({
              functionName,
              current: childCurrent,
              segments,
              index: index + 1,
              value,
              prototypeKeys,
              mode,
              owned,
              nullPrototype: Object.getPrototypeOf(current) === null,
          });
    if (!child.changed) return { result: current, changed: false };

    const copy = owned?.has(current) ? current : current.slice();
    owned?.add(copy);
    copy[numericIndex] = child.result;
    return { result: copy, changed: true };
}

/**
 * Edits an object key.
 *
 * @param current - The parent object. It is not mutated.
 * @param index - The index of `segment` in `segments`.
 * @param prototypeKeys - How dangerous keys are written.
 * @param mode - `"set"` or `"unset"`.
 * @returns The edited object, or the same object when nothing changed.
 */
function writeObjectKey({
    current,
    segments,
    index,
    segment,
    value,
    prototypeKeys,
    functionName,
    mode,
    owned,
    isLast,
}: {
    current: object;
    segments: readonly PathSegmentType[];
    index: number;
    segment: PathSegmentType;
    value: unknown;
    prototypeKeys: PrototypeKeysType;
    functionName: string;
    mode: "set" | "unset";
    owned: WeakSet<object> | undefined;
    isLast: boolean;
}): PathEditType {
    const key = segment;
    const hasKey = Object.hasOwn(current, key);
    if (mode === "unset" && isLast) {
        if (!hasKey) return { result: current, changed: false };

        const copy = copyPropertyRecord({
            value: current,
            prototypeKeys,
            functionName,
        });
        delete (copy as Record<PropertyKey, unknown>)[key];
        return { result: copy, changed: true };
    }

    const childCurrent = hasKey
        ? (current as Record<PropertyKey, unknown>)[key]
        : undefined;
    const child = isLast
        ? {
              result: value,
              changed: !(hasKey && Object.is(childCurrent, value)),
          }
        : writeSegments({
              functionName,
              current: childCurrent,
              segments,
              index: index + 1,
              value,
              prototypeKeys,
              mode,
              owned,
              nullPrototype: Object.getPrototypeOf(current) === null,
          });
    if (!child.changed) return { result: current, changed: false };
    if (Array.isArray(current)) {
        const copy = owned?.has(current) ? current : current.slice();
        owned?.add(copy);
        writeOwnProperty({
            functionName,
            target: copy,
            key,
            value: child.result,
            prototypeKeys,
        });

        return { result: copy, changed: true };
    }

    const copy = owned?.has(current)
        ? current
        : copyPropertyRecord({ value: current, prototypeKeys, functionName });
    owned?.add(copy);
    writeOwnProperty({
        functionName,
        target: copy,
        key,
        value: child.result,
        prototypeKeys,
    });

    return { result: copy, changed: true };
}

/**
 * Whether `value` can hold string or symbol keys for a path edit.
 *
 * Maps, sets, and binary containers are replaced instead of copied, because a
 * path key is not a map key or a byte offset.
 */
function isPropertyRecord(value: unknown): value is object {
    return (
        isObjectLikeValue(value) &&
        !isMapValue(value) &&
        !isSetValue(value) &&
        !isWeakMapValue(value) &&
        !isWeakSetValue(value) &&
        !isBinaryContainer(value)
    );
}

/**
 * Copies a property record for a path edit.
 *
 * Arrays are sliced. Other records copy own enumerable string keys.
 *
 * @param prototypeKeys - How dangerous keys are copied.
 * @returns A new record.
 */
function copyPropertyRecord({
    value,
    prototypeKeys,
    functionName,
}: {
    value: object;
    prototypeKeys: PrototypeKeysType;
    functionName: string;
}): object {
    if (Array.isArray(value)) return value.slice();

    return copyEnumerableProperties({
        source: value,
        prototypeKeys,
        functionName,
    });
}
