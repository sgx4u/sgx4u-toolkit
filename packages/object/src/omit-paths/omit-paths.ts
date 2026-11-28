import {
    defaultPathDelimiter,
    pathStyleValues,
} from "../constants/object-options.constants.js";
import {
    createDictionary,
    readOwnProperty,
    writeOwnProperty,
} from "../utils/dangerous-key.util.js";
import {
    readChoice,
    readPathDelimiter,
} from "../utils/describe-received.util.js";
import {
    arrayIndexFromSegment,
    canonicalInteger,
    resolvePathSegments,
} from "../utils/path-text.util.js";
import {
    isBinaryContainer,
    isMapValue,
    isObjectLikeValue,
    isPlainObjectValue,
    isSetValue,
    isWeakMapValue,
    isWeakSetValue,
} from "../utils/value-kind.util.js";
import type { PathSegmentType } from "../types/path.type.js";
import type { OmitPathsArgumentsType } from "./omit-paths.type.js";

/**
 * A removal at one node.
 *
 * `drop` is true when a plain object became empty and its parent should
 * leave the key out.
 */
type PathRemovalType = {
    result: unknown;
    changed: boolean;
    drop: boolean;
};

/**
 * Returns a copy of `object` with the given paths removed.
 *
 * The walk copies only the ancestors of a removed path. Unchanged subtrees
 * keep their references. When no path is removed, the same object is
 * returned. The input is not mutated.
 *
 * A plain object that becomes empty is removed from its parent, and that
 * rule repeats, so `{ a: { b: { c: 1 } } }` without `a.b.c` becomes `{}`.
 * The root may be an empty object. An empty array is kept. When an array
 * element is removed, or a plain-object element becomes empty, the index is
 * spliced out and later items shift. A hole is preserved when it is not the
 * removed index.
 *
 * An empty path and an illegal path are ignored. Dangerous own keys that
 * stay on a copied object are written with `Object.defineProperty`. `null`,
 * primitives, and functions return `undefined`.
 *
 * @throws {RangeError} When `pathStyle` is unknown or `pathDelimiter` is empty.
 */
export function omitPaths(omitPathsArguments: OmitPathsArgumentsType): unknown {
    if (
        !isObjectLikeValue(omitPathsArguments.object) ||
        !Array.isArray(omitPathsArguments.paths)
    ) {
        return undefined;
    }

    const pathStyle = readChoice({
        value: omitPathsArguments.pathStyle,
        name: "pathStyle",
        allowed: pathStyleValues,
        fallback: "dot",
    });
    const pathDelimiter = readPathDelimiter({
        value: omitPathsArguments.pathDelimiter,
        fallback: defaultPathDelimiter,
    });
    const parsed: PathSegmentType[][] = [];
    for (const path of omitPathsArguments.paths) {
        const segments = resolvePathSegments({
            path,
            pathStyle,
            pathDelimiter,
        });
        if (segments === undefined || segments.length === 0) {
            continue;
        }

        parsed.push(segments);
    }

    return removePaths({ value: omitPathsArguments.object, paths: parsed })
        .result;
}

/**
 * Removes `paths` from `value`.
 *
 * An empty path list returns `value`. Maps, sets, and binary containers are
 * left unchanged because a path key is not one of their entries.
 *
 * @param paths - PathsType relative to this node. Each path is non-empty.
 * @returns The edited node, and whether a parent should drop it.
 */
function removePaths({
    value,
    paths,
}: {
    value: unknown;
    paths: readonly (readonly PathSegmentType[])[];
}): PathRemovalType {
    if (paths.length === 0) {
        return { result: value, changed: false, drop: false };
    }

    if (Array.isArray(value)) return removeFromArray({ value, paths });
    if (isPropertyContainer(value)) return removeFromRecord({ value, paths });

    return { result: value, changed: false, drop: false };
}

/**
 * Removes paths from an array.
 *
 * Index removals are applied from the highest index so a splice does not
 * change an index that is still waiting. Named properties on the array are
 * copied onto the result when the array itself changes.
 *
 * @param value - The source array. It is not mutated.
 * @returns The edited array. `drop` is always false.
 */
function removeFromArray({
    value,
    paths,
}: {
    value: readonly unknown[];
    paths: readonly (readonly PathSegmentType[])[];
}): PathRemovalType {
    const grouped = groupArrayPaths(paths);
    const copy = value.slice();
    let changed = false;
    for (const index of indexesDescending(grouped.indexes)) {
        const nested = grouped.indexes.get(index);
        if (nested === undefined || index >= copy.length) {
            continue;
        }

        if (removesWholeValue(nested)) {
            copy.splice(index, 1);
            changed = true;
            continue;
        }

        if (!Object.hasOwn(copy, index)) {
            continue;
        }

        const child = removePaths({ value: copy[index], paths: nested });
        if (child.drop) {
            copy.splice(index, 1);
            changed = true;
            continue;
        }

        if (child.changed) {
            copy[index] = child.result;
            changed = true;
        }
    }

    const extrasChanged = applyArrayExtras({
        source: value,
        target: copy,
        keys: grouped.keys,
    });
    if (!changed && !extrasChanged) {
        return { result: value, changed: false, drop: false };
    }

    return { result: copy, changed: true, drop: false };
}

/**
 * Removes paths from a property record.
 *
 * @param value - The source object. It is not mutated.
 * @returns The edited object. `drop` is true when a plain object is left empty.
 */
function removeFromRecord({
    value,
    paths,
}: {
    value: object;
    paths: readonly (readonly PathSegmentType[])[];
}): PathRemovalType {
    const grouped = groupRecordPaths(paths);
    let changed = false;
    const target = createDictionary(value);
    for (const key of Object.keys(value)) {
        const current = readOwnProperty({ value, key });
        const nested = grouped.get(key);
        if (nested === undefined) {
            writeOwnProperty({
                target,
                key,
                value: current,
                prototypeKeys: "keep",
            });
            continue;
        }

        if (removesWholeValue(nested)) {
            changed = true;
            continue;
        }

        const child = removePaths({ value: current, paths: nested });
        if (child.drop) {
            changed = true;
            continue;
        }

        if (child.changed) {
            changed = true;
            writeOwnProperty({
                target,
                key,
                value: child.result,
                prototypeKeys: "keep",
            });
            continue;
        }

        writeOwnProperty({
            target,
            key,
            value: current,
            prototypeKeys: "keep",
        });
    }

    if (!changed) return { result: value, changed: false, drop: false };

    return {
        result: target,
        changed: true,
        drop: becameEmptyPlainObject({ source: value, target }),
    };
}

/**
 * Whether `value` stores string keys that a path can remove.
 *
 * @returns `true` for a plain object, a class instance, or a date.
 */
function isPropertyContainer(value: unknown): value is object {
    return (
        isObjectLikeValue(value) &&
        !Array.isArray(value) &&
        !isMapValue(value) &&
        !isSetValue(value) &&
        !isWeakMapValue(value) &&
        !isWeakSetValue(value) &&
        !isBinaryContainer(value)
    );
}

/** Groups array paths by an index or by a named property. */
function groupArrayPaths(paths: readonly (readonly PathSegmentType[])[]): {
    indexes: Map<number, PathSegmentType[][]>;
    keys: Map<string, PathSegmentType[][]>;
} {
    const indexes: Map<number, PathSegmentType[][]> = new Map();
    const keys: Map<string, PathSegmentType[][]> = new Map();
    for (const path of paths) {
        const head = path[0];
        if (head === undefined) {
            continue;
        }

        const rest = path.slice(1);
        const index = arrayIndexFromSegment(head);
        if (index !== undefined) {
            pushGrouped({ grouped: indexes, key: index, rest });
            continue;
        }

        pushGrouped({ grouped: keys, key: String(head), rest });
    }

    return { indexes, keys };
}

/**
 * Lists map keys from the highest number to the lowest.
 *
 * @returns The indexes, highest first.
 */
function indexesDescending(
    indexes: ReadonlyMap<number, PathSegmentType[][]>,
): number[] {
    const values: number[] = [];
    for (const index of indexes.keys()) {
        values.push(index);
    }

    values.sort((left, right) => compareIndexDescending({ left, right }));
    return values;
}

/**
 * Whether one of the remaining paths removes this node.
 *
 * @param rests - Path tails. An empty tail removes the node.
 */
function removesWholeValue(
    rests: readonly (readonly PathSegmentType[])[],
): boolean {
    for (const rest of rests) {
        if (rest.length === 0) return true;
    }

    return false;
}

/**
 * Copies or removes named properties on an array.
 *
 * Index keys below `source.length` are left to the index walk. The target
 * is a copy and receives the properties that remain.
 *
 * @param target - The array copy. It is mutated.
 * @returns `true` when a named property was removed or edited.
 */
function applyArrayExtras({
    source,
    target,
    keys,
}: {
    source: readonly unknown[];
    target: unknown[];
    keys: ReadonlyMap<string, PathSegmentType[][]>;
}): boolean {
    let changed = false;
    for (const key of Object.keys(source)) {
        if (isArrayIndexKey({ key, length: source.length })) {
            continue;
        }

        const current = readOwnProperty({ value: source, key });
        const nested = keys.get(key);
        if (nested === undefined) {
            writeOwnProperty({
                target,
                key,
                value: current,
                prototypeKeys: "keep",
            });
            continue;
        }

        if (removesWholeValue(nested)) {
            changed = true;
            continue;
        }

        const child = removePaths({ value: current, paths: nested });
        if (child.drop) {
            changed = true;
            continue;
        }

        if (child.changed) {
            changed = true;
            writeOwnProperty({
                target,
                key,
                value: child.result,
                prototypeKeys: "keep",
            });
            continue;
        }

        writeOwnProperty({
            target,
            key,
            value: current,
            prototypeKeys: "keep",
        });
    }

    return changed;
}

/** Groups object paths by the string form of the first segment. */
function groupRecordPaths(
    paths: readonly (readonly PathSegmentType[])[],
): Map<string, PathSegmentType[][]> {
    const grouped: Map<string, PathSegmentType[][]> = new Map();
    for (const path of paths) {
        const head = path[0];
        if (head === undefined) {
            continue;
        }

        pushGrouped({ grouped, key: String(head), rest: path.slice(1) });
    }

    return grouped;
}

/**
 * Whether a plain object lost every enumerable string key.
 *
 * A class instance is not dropped. The root caller ignores `drop`.
 *
 * @returns `true` when the parent should omit this object.
 */
function becameEmptyPlainObject({
    source,
    target,
}: {
    source: object;
    target: object;
}): boolean {
    return isPlainObjectValue(source) && Object.keys(target).length === 0;
}

/** Appends a path tail to a group, creating the group when needed. */
function pushGrouped<Key>({
    grouped,
    key,
    rest,
}: {
    grouped: Map<Key, PathSegmentType[][]>;
    key: Key;
    rest: PathSegmentType[];
}): void {
    const existing = grouped.get(key);
    if (existing === undefined) {
        grouped.set(key, [rest]);
        return;
    }

    existing.push(rest);
}

/** Compares indexes so the larger one sorts first. */
function compareIndexDescending({
    left,
    right,
}: {
    left: number;
    right: number;
}): number {
    return right - left;
}

/** Whether `key` is an index that the array walk already covers. */
function isArrayIndexKey({
    key,
    length,
}: {
    key: string;
    length: number;
}): boolean {
    const index = canonicalInteger(key);
    return index !== undefined && index < length;
}
