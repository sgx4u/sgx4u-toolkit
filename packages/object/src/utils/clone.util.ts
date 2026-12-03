import { circularMarker } from "../constants/object-options.constants.js";
import type {
    CircularPolicyType,
    PrototypeKeysType,
    PrototypePolicyType,
} from "../types/object-config.type.js";
import type { PathSegmentType } from "../types/path.type.js";
import { createDictionary, writeOwnProperty } from "./dangerous-key.util.js";
import {
    isArrayBufferValue,
    isDataViewValue,
    isDateValue,
    isErrorValue,
    isMapValue,
    isObjectLikeValue,
    isPlainObjectValue,
    isRegExpValue,
    isSetValue,
    isTypedArrayValue,
    isURLSearchParamsValue,
    isURLValue,
    isWeakMapValue,
    isWeakSetValue,
} from "./value-kind.util.js";

/** Details passed to a `cloneDeepWith` customizer. */
export type CloneVisitType = {
    /** The value about to be cloned. */
    value: unknown;
    /** The key or index that led here. Omitted at the root. */
    key?: PropertyKey;
    /** The path from the root. */
    path: PathSegmentType[];
    /** The parent container. Omitted at the root. */
    parent?: unknown;
};

export type CloneDeepOptionsType = {
    /** Public function whose options produced this clone. */
    functionName: string;
    /** What to do when a value points at an ancestor. */
    circular: CircularPolicyType;
    /** How to copy a class instance. */
    prototypes: PrototypePolicyType;
    /** How to copy dangerous keys. `"skip"` drops them. */
    prototypeKeys: PrototypeKeysType;
    /** When set, called before the default clone of each value. */
    customizer?: (details: CloneVisitType) => unknown;
    /** Return value that means "use the default clone". */
    continueSentinel?: unknown;
};

type CloneFrameType = {
    ancestors: Set<object>;
    clones: WeakMap<object, unknown>;
    key: PropertyKey | undefined;
    parent: unknown;
    path: PathSegmentType[];
};

/**
 * A shallow copy of `value`.
 *
 * Primitives, functions, `WeakMap`, and `WeakSet` are returned as-is.
 * Containers are new instances. Nested values are shared. Dangerous own keys
 * are copied with `Object.defineProperty`.
 */
export function cloneShallowValue<Value>(value: Value): Value {
    if (
        !isObjectLikeValue(value) ||
        isWeakMapValue(value) ||
        isWeakSetValue(value)
    ) {
        return value;
    }

    if (Array.isArray(value)) return value.slice() as Value;
    if (isMapValue(value)) return new Map(value) as Value;
    if (isSetValue(value)) return new Set(value) as Value;

    const leaf = cloneLeaf(value);
    if (leaf !== undefined) return leaf as Value;

    const target = createDictionary(value);
    for (const key of Object.keys(value)) {
        writeOwnProperty({
            functionName: "cloneShallowValue",
            target,
            key,
            value: (value as Record<string, unknown>)[key],
            prototypeKeys: "keep",
        });
    }

    return target as Value;
}

/**
 * A deep copy of `value`.
 *
 * The clone is registered before its children are copied, so a cycle points
 * at the cloned node when `circular` is `"preserve"`. Shared references that
 * are not cycles stay shared. Functions, symbols, `WeakMap`, and `WeakSet`
 * are copied by reference.
 *
 * @throws {@link RangeError} When `circular` is `"throw"` and a cycle is found.
 */
export function cloneDeepValue({
    value,
    options,
}: {
    value: unknown;
    options: CloneDeepOptionsType;
}): unknown {
    return cloneNode({
        value,
        options,
        frame: {
            ancestors: new Set(),
            clones: new WeakMap(),
            key: undefined,
            parent: undefined,
            path: [],
        },
    });
}

/**
 * Copies a built-in that does not contain object children.
 *
 * @param value - A non-null object.
 * @returns The copy, or `undefined` when `value` is a record, array, map, set, or error.
 */
function cloneLeaf(value: object): unknown {
    if (isDateValue(value)) return new Date(value.getTime());
    if (isRegExpValue(value)) {
        const cloned = new RegExp(value.source, value.flags);
        cloned.lastIndex = value.lastIndex;
        return cloned;
    }

    if (isArrayBufferValue(value)) return value.slice(0);
    if (isDataViewValue(value)) {
        const copy = new ArrayBuffer(value.byteLength);
        new Uint8Array(copy).set(
            new Uint8Array(value.buffer, value.byteOffset, value.byteLength),
        );

        return new DataView(copy);
    }

    if (isTypedArrayValue(value)) {
        const constructor = value.constructor;
        if (typeof constructor === "function") {
            const TypedArray = constructor as new (
                entries: ArrayBufferView,
            ) => Exclude<ArrayBufferView, DataView>;

            return new TypedArray(value);
        }

        return value;
    }

    if (isURLValue(value)) return new URL(value.href);
    if (isURLSearchParamsValue(value)) return new URLSearchParams(value);

    return undefined;
}

/**
 * Clones one node.
 *
 * @throws {@link RangeError} When a cycle is rejected.
 */
function cloneNode({
    value,
    options,
    frame,
}: {
    value: unknown;
    options: CloneDeepOptionsType;
    frame: CloneFrameType;
}): unknown {
    if (options.customizer !== undefined) {
        const details: CloneVisitType = { path: frame.path, value };
        if (frame.key !== undefined) {
            details.key = frame.key;
        }

        if (frame.parent !== undefined) {
            details.parent = frame.parent;
        }

        const custom = options.customizer(details);
        if (custom !== options.continueSentinel) return custom;
    }

    if (!isObjectLikeValue(value)) return value;
    if (isWeakMapValue(value) || isWeakSetValue(value)) return value;
    if (frame.ancestors.has(value)) {
        return cyclingValue({
            value,
            circular: options.circular,
            frame,
            functionName: options.functionName,
        });
    }

    if (frame.clones.has(value)) return frame.clones.get(value);

    const leaf = cloneLeaf(value);
    if (leaf !== undefined) {
        frame.clones.set(value, leaf);
        return leaf;
    }

    if (Array.isArray(value)) return cloneArray({ value, options, frame });
    if (isMapValue(value)) return cloneMap({ value, options, frame });
    if (isSetValue(value)) return cloneSet({ value, options, frame });
    if (isErrorValue(value)) return cloneError({ value, options, frame });

    return cloneRecord({ value, options, frame });
}

/**
 * The clone to use when `value` points at an ancestor.
 *
 * `"preserve"` returns the clone already registered for that ancestor.
 *
 * @param value - The cycling object.
 * @param frame - Cycle state. `value` is already in `ancestors`.
 * @throws {@link RangeError} When `circular` is `"throw"`.
 */
function cyclingValue({
    value,
    circular,
    frame,
    functionName,
}: {
    value: object;
    circular: CircularPolicyType;
    frame: CloneFrameType;
    functionName: string;
}): unknown {
    if (circular === "throw") {
        throw new RangeError(
            `${functionName}: expected no cycle when "circular" is "throw", but received a value that points at an ancestor.`,
        );
    }

    if (circular === "replace") return circularMarker;
    if (circular === "skip") return undefined;

    return frame.clones.get(value);
}

/**
 * Deep-copies an array, preserving holes.
 *
 * @returns A new array.
 */
function cloneArray({
    value,
    options,
    frame,
}: {
    value: unknown[];
    options: CloneDeepOptionsType;
    frame: CloneFrameType;
}): unknown[] {
    const cloned: unknown[] = [];
    frame.clones.set(value, cloned);
    frame.ancestors.add(value);
    for (let index = 0; index < value.length; index += 1) {
        if (!Object.hasOwn(value, index)) {
            continue;
        }
        cloned[index] = cloneChild({
            child: value[index],
            key: index,
            parent: value,
            options,
            frame,
        });
    }

    frame.ancestors.delete(value);
    return cloned;
}

/**
 * Deep-copies a map.
 *
 * @returns A new map.
 */
function cloneMap({
    value,
    options,
    frame,
}: {
    value: Map<unknown, unknown>;
    options: CloneDeepOptionsType;
    frame: CloneFrameType;
}): Map<unknown, unknown> {
    const cloned = new Map<unknown, unknown>();
    frame.clones.set(value, cloned);
    frame.ancestors.add(value);
    for (const [key, entry] of value) {
        cloned.set(
            cloneChild({
                child: key,
                key: key as PropertyKey,
                parent: value,
                options,
                frame,
            }),
            cloneChild({
                child: entry,
                key: key as PropertyKey,
                parent: value,
                options,
                frame,
            }),
        );
    }

    frame.ancestors.delete(value);
    return cloned;
}

/**
 * Deep-copies a set.
 *
 * @returns A new set.
 */
function cloneSet({
    value,
    options,
    frame,
}: {
    value: Set<unknown>;
    options: CloneDeepOptionsType;
    frame: CloneFrameType;
}): Set<unknown> {
    const cloned = new Set<unknown>();
    frame.clones.set(value, cloned);
    frame.ancestors.add(value);
    let index = 0;
    for (const entry of value) {
        cloned.add(
            cloneChild({
                child: entry,
                key: index,
                parent: value,
                options,
                frame,
            }),
        );
        index += 1;
    }

    frame.ancestors.delete(value);
    return cloned;
}

/** Deep-copies an error's name, message, cause, and own enumerable properties. */
function cloneError({
    value,
    options,
    frame,
}: {
    value: Error;
    options: CloneDeepOptionsType;
    frame: CloneFrameType;
}): Error {
    const cloned = new Error(value.message);

    // A subclass name comes from its prototype, so it stays hidden like the original.
    Object.defineProperty(cloned, "name", {
        value: value.name,
        enumerable: false,
        writable: true,
        configurable: true,
    });

    if (typeof value.stack === "string") {
        cloned.stack = value.stack;
    }

    frame.clones.set(value, cloned);
    frame.ancestors.add(value);
    if (Object.hasOwn(value, "cause")) {
        Object.defineProperty(cloned, "cause", {
            value: cloneChild({
                child: (value as { cause?: unknown }).cause,
                key: "cause",
                parent: value,
                options,
                frame,
            }),
            enumerable: Object.prototype.propertyIsEnumerable.call(
                value,
                "cause",
            ),
            writable: true,
            configurable: true,
        });
    }

    for (const key of Object.keys(value)) {
        writeOwnProperty({
            functionName: options.functionName,
            target: cloned,
            key,
            value: cloneChild({
                child: (value as unknown as Record<string, unknown>)[key],
                key,
                parent: value,
                options,
                frame,
            }),
            prototypeKeys: options.prototypeKeys,
        });
    }

    frame.ancestors.delete(value);
    return cloned;
}

/**
 * Deep-copies a plain object or a class instance.
 *
 * `"strip"` and plain objects use an ordinary object. A null prototype stays
 * null. `"keep"` on a class instance uses the same prototype.
 *
 * @returns A new record.
 */
function cloneRecord({
    value,
    options,
    frame,
}: {
    value: object;
    options: CloneDeepOptionsType;
    frame: CloneFrameType;
}): object {
    const target = recordTarget({ value, prototypes: options.prototypes });
    frame.clones.set(value, target);
    frame.ancestors.add(value);
    for (const key of Object.keys(value)) {
        writeOwnProperty({
            functionName: options.functionName,
            target,
            key,
            value: cloneChild({
                child: (value as Record<string, unknown>)[key],
                key,
                parent: value,
                options,
                frame,
            }),
            prototypeKeys: options.prototypeKeys,
        });
    }

    frame.ancestors.delete(value);
    return target;
}

/**
 * Clones a child and extends the path when the key is a string or number.
 *
 * @param parent - The parent container.
 */
function cloneChild({
    child,
    key,
    parent,
    options,
    frame,
}: {
    child: unknown;
    key: PropertyKey;
    parent: object;
    options: CloneDeepOptionsType;
    frame: CloneFrameType;
}): unknown {
    const path =
        typeof key === "string" || typeof key === "number"
            ? [...frame.path, key]
            : frame.path;

    return cloneNode({
        value: child,
        options,
        frame: {
            ancestors: frame.ancestors,
            clones: frame.clones,
            key,
            parent,
            path,
        },
    });
}

/**
 * The empty object that receives a record's properties.
 *
 * @param prototypes - `"keep"` reuses a class prototype. Plain objects stay plain.
 */
function recordTarget({
    value,
    prototypes,
}: {
    value: object;
    prototypes: PrototypePolicyType;
}): object {
    if (Object.getPrototypeOf(value) === null) {
        return Object.create(null) as object;
    }

    if (prototypes === "keep" && !isPlainObjectValue(value)) {
        return Object.create(Object.getPrototypeOf(value)) as object;
    }

    return {};
}
