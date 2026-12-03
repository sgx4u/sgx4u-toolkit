import {
    defaultPathDelimiter,
    pathStyleValues,
    prototypeKeyValues,
} from "../constants/object-options.constants.js";
import { readArgumentRecord } from "../utils/argument-record.util.js";
import { readOwnProperty } from "../utils/dangerous-key.util.js";
import {
    readChoice,
    readPathDelimiter,
} from "../utils/describe-received.util.js";
import { setPathSegments } from "../utils/path-edit.util.js";
import { resolvePathSegments } from "../utils/path-text.util.js";
import {
    isObjectLikeValue,
    isPlainObjectValue,
} from "../utils/value-kind.util.js";
import type { PrototypeKeysType } from "../types/object-config.type.js";
import type { ObjectPathType, PathStyleType } from "../types/path.type.js";
import type { ApplyPathUpdatesArgumentsType } from "./apply-path-updates.type.js";

/** One normalized write. */
type NormalizedUpdateType = {
    path: ObjectPathType;
    value: unknown;
};

/**
 * Applies path writes from left to right and returns the new object.
 *
 * `updates` may be a plain object whose keys are path strings, or an array
 * of `{ path, value }` entries. Each write uses `setPathSegments`. A later
 * write sees the earlier results. An empty path replaces the current root.
 * An illegal path and an array entry without a path are skipped. When no
 * write changes the value, the same object is returned. The input and
 * `updates` are not mutated.
 *
 * Dangerous keys follow `prototypeKeys`. `"skip"` does not change
 * `Object.prototype`. The call returns `undefined` when `object` is not
 * object-like, or when `updates` is neither a plain object nor an array.
 *
 * A missing or non-object arguments value returns `undefined`.
 *
 * @returns The edited object, or `undefined` when the input is not valid.
 * @throws {@link RangeError} When `pathStyle` or `prototypeKeys` is unknown, `pathDelimiter` is empty, or a dangerous key is rejected.
 */
export function applyPathUpdates(
    applyPathUpdatesArguments: ApplyPathUpdatesArgumentsType,
): unknown {
    const resolved = readArgumentRecord<ApplyPathUpdatesArgumentsType>(
        applyPathUpdatesArguments,
    );
    if (resolved === undefined) return undefined;

    const pathStyle = readChoice({
        functionName: "applyPathUpdates",
        value: resolved.pathStyle,
        name: "pathStyle",
        allowed: pathStyleValues,
        fallback: "dot",
    });
    const prototypeKeys = readChoice({
        functionName: "applyPathUpdates",
        value: resolved.prototypeKeys,
        name: "prototypeKeys",
        allowed: prototypeKeyValues,
        fallback: "skip",
    });
    const pathDelimiter = readPathDelimiter({
        functionName: "applyPathUpdates",
        value: resolved.pathDelimiter,
        fallback: defaultPathDelimiter,
    });
    const updates = readUpdates(resolved.updates);
    if (!isObjectLikeValue(resolved.object) || updates === undefined) {
        return undefined;
    }

    return applyUpdates({
        object: resolved.object,
        updates,
        pathStyle,
        pathDelimiter,
        prototypeKeys,
    });
}

/**
 * Writes each update onto a running copy.
 *
 * Containers copied by an earlier update are edited in place, so each
 * ancestor is copied once however many updates pass through it.
 *
 * @param prototypeKeys - How dangerous keys are written.
 * @throws {@link RangeError} When a dangerous key is rejected.
 */
function applyUpdates({
    object,
    updates,
    pathStyle,
    pathDelimiter,
    prototypeKeys,
}: {
    object: object;
    updates: readonly NormalizedUpdateType[];
    pathStyle: PathStyleType;
    pathDelimiter: string;
    prototypeKeys: PrototypeKeysType;
}): unknown {
    let current: unknown = object;
    const owned = new WeakSet<object>();
    for (const update of updates) {
        const segments = resolvePathSegments({
            path: update.path,
            pathStyle,
            pathDelimiter,
        });
        if (segments === undefined) {
            continue;
        }
        current = setPathSegments({
            functionName: "applyPathUpdates",
            root: current,
            segments,
            value: update.value,
            prototypeKeys,
            owned,
        }).result;
    }

    return current;
}

/**
 * Normalizes a record or an array of writes.
 *
 * @returns The writes in application order, or `undefined` when the value is neither form.
 */
function readUpdates(
    updates: unknown,
): readonly NormalizedUpdateType[] | undefined {
    if (Array.isArray(updates)) return readUpdateList(updates);
    if (isPlainObjectValue(updates)) return readUpdateRecord(updates);

    return undefined;
}

/**
 * Reads array entries that own a path.
 *
 * @returns One update per usable entry, in order.
 */
function readUpdateList(updates: readonly unknown[]): NormalizedUpdateType[] {
    const normalized: NormalizedUpdateType[] = [];
    for (const update of updates) {
        const parsed = readUpdateEntry(update);
        if (parsed !== undefined) {
            normalized.push(parsed);
        }
    }

    return normalized;
}

/**
 * Reads a plain object's keys as path strings.
 *
 * @returns One update per enumerable string key, in key order.
 */
function readUpdateRecord(
    updates: Record<string, unknown>,
): NormalizedUpdateType[] {
    const normalized: NormalizedUpdateType[] = [];
    for (const key of Object.keys(updates)) {
        normalized.push({
            path: key,
            value: readOwnProperty({ value: updates, key }),
        });
    }

    return normalized;
}

/**
 * Reads one `{ path, value }` entry.
 *
 * @returns The entry, or `undefined` when it has no usable path.
 */
function readUpdateEntry(update: unknown): NormalizedUpdateType | undefined {
    if (!isObjectLikeValue(update) || !Object.hasOwn(update, "path")) {
        return undefined;
    }

    const path = readOwnProperty({ value: update, key: "path" });
    if (!isObjectPath(path)) return undefined;

    const value = Object.hasOwn(update, "value")
        ? readOwnProperty({ value: update, key: "value" })
        : undefined;
    return { path, value };
}

/**
 * Whether `value` is a path this package can resolve.
 *
 * @returns `true` for a string, a number, or an array of strings and numbers.
 */
function isObjectPath(value: unknown): value is ObjectPathType {
    if (typeof value === "string" || typeof value === "number") return true;
    if (!Array.isArray(value)) return false;

    for (const segment of value) {
        if (typeof segment !== "string" && typeof segment !== "number") {
            return false;
        }
    }

    return true;
}
