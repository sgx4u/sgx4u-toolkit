import type {
    ArrayMergeType,
    CircularPolicyType,
    PrototypeKeysType,
} from "../types/object-config.type.js";
import type { PathSegmentType } from "../types/path.type.js";
import {
    createDictionary,
    isDangerousKey,
    writeOwnProperty,
} from "./dangerous-key.util.js";
import { cloneDeepValue, cloneShallowValue } from "./clone.util.js";
import { isObjectLikeValue, isPlainObjectValue } from "./value-kind.util.js";

/** Details passed to a `mergeDeep` customizer. */
export type MergeVisitType = {
    /** The key being merged. */
    key: PropertyKey;
    /** The value already on the result. */
    targetValue: unknown;
    /** The value from the source object. */
    sourceValue: unknown;
    /** The path of this key, including the key. */
    path: PathSegmentType[];
};

export type MergeOptionsType = {
    /** Public function whose options produced this merge. */
    functionName: string;
    /** How arrays combine. */
    arrayMerge: ArrayMergeType;
    /** How dangerous keys are written. */
    prototypeKeys: PrototypeKeysType;
    /** How a cycle in the source is handled. */
    circular: CircularPolicyType;
    /**
     * When this returns a value other than `undefined`, that value is used.
     * `undefined` means "use the default rule".
     */
    customizer?: (details: MergeVisitType) => unknown;
};

export type DefaultsOptionsType = {
    /** Public function whose options produced this fill. */
    functionName: string;
    /** How arrays combine when both sides are arrays. */
    arrayMerge: ArrayMergeType;
    /** How dangerous keys are written. */
    prototypeKeys: PrototypeKeysType;
};

/**
 * Merges plain objects and arrays from left to right.
 *
 * The inputs are not mutated. Unchanged nested values keep their references.
 * A non-object item is ignored. When nothing is object-like, the result is `{}`.
 *
 * @param objects - Values to merge. The caller has already checked that this is an array.
 * @throws {@link RangeError} When a cycle or a dangerous key is rejected.
 */
export function mergeDeepValues({
    objects,
    options,
}: {
    objects: readonly unknown[];
    options: MergeOptionsType;
}): object {
    let result: unknown;
    let started = false;
    for (const item of objects) {
        if (!isObjectLikeValue(item)) {
            continue;
        }

        if (!started) {
            result = cloneShallowValue(item);
            started = true;
            continue;
        }
        result = mergePair({
            target: result,
            source: item,
            options,
            path: [],
            seen: new WeakMap(),
        });
    }

    if (!started || !isObjectLikeValue(result)) return {};

    return result;
}

/**
 * Fills keys that are missing or `undefined`.
 *
 * A present `null`, `0`, or `""` is kept. The inputs are not mutated.
 *
 * @param sources - Default objects, already flattened to a list.
 * @throws {@link RangeError} When a dangerous key is rejected.
 */
export function defaultsDeepValues({
    object,
    sources,
    options,
}: {
    object: object;
    sources: readonly unknown[];
    options: DefaultsOptionsType;
}): object {
    let result: object = cloneShallowValue(object);
    // A shallow copy points a cycle back at the input. `replaced` lets the
    // fill treat that input as the copy being built.
    const replaced = new WeakMap<object, object>();
    if (result !== object) replaced.set(object, result);

    for (const source of sources) {
        if (!isObjectLikeValue(source)) {
            continue;
        }

        // The target is object-like, so filling it always yields an object.
        result = fillPair({
            target: result,
            source,
            options,
            path: [],
            stack: [],
            replaced,
        }) as object;
    }

    return result;
}

/**
 * Merges `source` onto `target`.
 *
 * @param path - The path of `target`.
 * @param seen - Source objects already merged, for cycles and shared references.
 */
function mergePair({
    target,
    source,
    options,
    path,
    seen,
}: {
    target: unknown;
    source: unknown;
    options: MergeOptionsType;
    path: PathSegmentType[];
    seen: WeakMap<object, unknown>;
}): unknown {
    if (Array.isArray(target) && Array.isArray(source)) {
        return mergeArrays({ target, source, options, path, seen });
    }

    if (!isPlainObjectValue(target) || !isPlainObjectValue(source)) {
        return cloneDeepValue({
            value: source,
            options: {
                functionName: options.functionName,
                circular: options.circular,
                prototypeKeys: options.prototypeKeys,
                prototypes: "strip",
            },
        });
    }

    if (seen.has(source)) {
        if (options.circular === "throw") {
            throw new RangeError(
                `${options.functionName}: expected no cycle when "circular" is "throw", but received a source that points at an ancestor.`,
            );
        }

        if (options.circular === "skip") return target;

        return seen.get(source);
    }

    const merged = createDictionary(target);
    seen.set(source, merged);
    const keys = new Set([...Object.keys(target), ...Object.keys(source)]);
    for (const key of keys) {
        if (isDangerousKey(key) && options.prototypeKeys === "skip") {
            continue;
        }

        const hasTarget = Object.hasOwn(target, key);
        const hasSource = Object.hasOwn(source, key);
        if (!hasSource) {
            writeOwnProperty({
                functionName: options.functionName,
                target: merged,
                key,
                value: target[key],
                prototypeKeys: options.prototypeKeys,
            });
            continue;
        }

        const sourceValue = source[key];
        const targetValue = hasTarget ? target[key] : undefined;
        const nextPath = [...path, key];
        if (options.customizer !== undefined && hasTarget) {
            const custom = options.customizer({
                key,
                path: nextPath,
                sourceValue,
                targetValue,
            });
            if (custom !== undefined) {
                writeOwnProperty({
                    functionName: options.functionName,
                    target: merged,
                    key,
                    value: custom,
                    prototypeKeys: options.prototypeKeys,
                });
                continue;
            }
        }

        const child = hasTarget
            ? mergePair({
                  target: targetValue,
                  source: sourceValue,
                  options,
                  path: nextPath,
                  seen,
              })
            : cloneDeepValue({
                  value: sourceValue,
                  options: {
                      functionName: options.functionName,
                      circular: options.circular,
                      prototypeKeys: options.prototypeKeys,
                      prototypes: "strip",
                  },
              });
        writeOwnProperty({
            functionName: options.functionName,
            target: merged,
            key,
            value: child,
            prototypeKeys: options.prototypeKeys,
        });
    }

    // Only ancestors count as a cycle. A source that is shared by two
    // siblings is merged into each sibling's own target.
    seen.delete(source);
    return merged;
}

/**
 * Fills `target` from `source` without overwriting defined values.
 *
 * Callers check `activeFill` before recursing, so a circular pair reuses the
 * object already being built instead of entering `fillPair` again.
 *
 * @param path - The path of `target`.
 */
function fillPair({
    target,
    source,
    options,
    path,
    stack,
    replaced,
}: {
    target: unknown;
    source: unknown;
    options: DefaultsOptionsType;
    path: PathSegmentType[];
    stack: FillFrameType[];
    replaced: ReplacedTargetsType;
}): unknown {
    if (Array.isArray(target) && Array.isArray(source)) {
        return fillArrays({ target, source, options, path, stack, replaced });
    }

    if (!isPlainObjectValue(target) || !isPlainObjectValue(source)) {
        // Fill only starts from an object-like target, so it is never `undefined`.
        return target;
    }

    const filled = createDictionary(target);
    stack.push({ target, source, filled });
    for (const key of Object.keys(target)) {
        writeOwnProperty({
            functionName: options.functionName,
            target: filled,
            key,
            value: copiedTargetValue({
                value: target[key],
                target,
                filled,
                replaced,
            }),
            prototypeKeys: options.prototypeKeys,
        });
    }

    for (const key of Object.keys(source)) {
        if (isDangerousKey(key) && options.prototypeKeys === "skip") {
            continue;
        }

        const hasTarget = Object.hasOwn(target, key);
        const targetValue = hasTarget ? target[key] : undefined;
        const logicalTarget = replacedTarget({ value: targetValue, replaced });
        const activeChild = activeFill({
            stack,
            target: logicalTarget,
            source: source[key],
        });
        if (activeChild !== undefined) {
            writeOwnProperty({
                functionName: options.functionName,
                target: filled,
                key,
                value: activeChild,
                prototypeKeys: options.prototypeKeys,
            });
            continue;
        }

        if (!hasTarget || targetValue === undefined) {
            writeOwnProperty({
                functionName: options.functionName,
                target: filled,
                key,
                value: cloneDeepValue({
                    value: source[key],
                    options: {
                        functionName: options.functionName,
                        circular: "preserve",
                        prototypeKeys: options.prototypeKeys,
                        prototypes: "strip",
                    },
                }),
                prototypeKeys: options.prototypeKeys,
            });
            continue;
        }

        if (
            isPlainObjectValue(logicalTarget) &&
            isPlainObjectValue(source[key])
        ) {
            writeOwnProperty({
                functionName: options.functionName,
                target: filled,
                key,
                value: fillPair({
                    target: logicalTarget,
                    source: source[key],
                    options,
                    path: [...path, key],
                    stack,
                    replaced,
                }),
                prototypeKeys: options.prototypeKeys,
            });
            continue;
        }

        if (Array.isArray(logicalTarget) && Array.isArray(source[key])) {
            writeOwnProperty({
                functionName: options.functionName,
                target: filled,
                key,
                value: fillArrays({
                    target: logicalTarget,
                    source: source[key],
                    options,
                    path: [...path, key],
                    stack,
                    replaced,
                }),
                prototypeKeys: options.prototypeKeys,
            });
        }
    }

    stack.pop();
    return filled;
}

/** One `target`/`source` pair currently being filled, including its result. */
type FillFrameType = {
    target: object;
    source: object;
    filled: object;
};

/** Objects replaced by the shallow copy that `defaultsDeep` fills. */
type ReplacedTargetsType = WeakMap<object, object>;

/**
 * Merges two arrays.
 *
 * `"replace"` clones `source`. `"concat"` appends a clone of `source` after
 * `target`. `"index"` merges plain objects at the same index and appends
 * extra source elements. A hole in `source` keeps the target element.
 *
 * @returns A new array.
 */
function mergeArrays({
    target,
    source,
    options,
    path,
    seen,
}: {
    target: unknown[];
    source: unknown[];
    options: MergeOptionsType;
    path: PathSegmentType[];
    seen: WeakMap<object, unknown>;
}): unknown[] {
    if (options.arrayMerge === "replace") {
        return cloneDeepValue({
            value: source,
            options: {
                functionName: options.functionName,
                circular: options.circular,
                prototypeKeys: options.prototypeKeys,
                prototypes: "strip",
            },
        }) as unknown[];
    }

    if (options.arrayMerge === "concat") {
        const appended = cloneDeepValue({
            value: source,
            options: {
                functionName: options.functionName,
                circular: options.circular,
                prototypeKeys: options.prototypeKeys,
                prototypes: "strip",
            },
        });

        return target.concat(appended as unknown[]);
    }

    const length = Math.max(target.length, source.length);
    const merged: unknown[] = [];
    for (let index = 0; index < length; index += 1) {
        const hasTarget = index < target.length && Object.hasOwn(target, index);
        const hasSource = index < source.length && Object.hasOwn(source, index);
        if (!hasSource) {
            if (hasTarget) {
                merged[index] = target[index];
            }
            continue;
        }

        if (!hasTarget) {
            merged[index] = cloneDeepValue({
                value: source[index],
                options: {
                    functionName: options.functionName,
                    circular: options.circular,
                    prototypeKeys: options.prototypeKeys,
                    prototypes: "strip",
                },
            });
            continue;
        }
        merged[index] = mergePair({
            target: target[index],
            source: source[index],
            options,
            path: [...path, index],
            seen,
        });
    }

    return merged;
}

/**
 * Fills array elements that are missing or `undefined`.
 *
 * `"replace"` keeps the target array, because it is already present.
 * `"concat"` appends a clone of the source. `"index"` fills holes and merges
 * plain-object elements.
 *
 * @returns A new array, or `target` when `"replace"` keeps it.
 */
function fillArrays({
    target,
    source,
    options,
    path,
    stack,
    replaced,
}: {
    target: unknown[];
    source: unknown[];
    options: DefaultsOptionsType;
    path: PathSegmentType[];
    stack: FillFrameType[];
    replaced: ReplacedTargetsType;
}): unknown[] {
    if (options.arrayMerge === "replace") return target;
    if (options.arrayMerge === "concat") {
        const appended = cloneDeepValue({
            value: source,
            options: {
                functionName: options.functionName,
                circular: "preserve",
                prototypeKeys: options.prototypeKeys,
                prototypes: "strip",
            },
        });

        return target.concat(appended as unknown[]);
    }

    const length = Math.max(target.length, source.length);
    const filled: unknown[] = [];
    stack.push({ target, source, filled });
    for (let index = 0; index < length; index += 1) {
        const hasTarget = index < target.length && Object.hasOwn(target, index);
        const hasSource = index < source.length && Object.hasOwn(source, index);
        const targetValue = hasTarget ? target[index] : undefined;
        const logicalTarget = replacedTarget({ value: targetValue, replaced });
        if (hasTarget && targetValue !== undefined && hasSource) {
            const sourceValue = source[index];
            const activeChild = activeFill({
                stack,
                target: logicalTarget,
                source: sourceValue,
            });
            if (activeChild !== undefined) {
                filled[index] = activeChild;
                continue;
            }

            if (
                isPlainObjectValue(logicalTarget) &&
                isPlainObjectValue(sourceValue)
            ) {
                filled[index] = fillPair({
                    target: logicalTarget,
                    source: sourceValue,
                    options,
                    path: [...path, index],
                    stack,
                    replaced,
                });
                continue;
            }

            if (Array.isArray(logicalTarget) && Array.isArray(sourceValue)) {
                filled[index] = fillArrays({
                    target: logicalTarget,
                    source: sourceValue,
                    options,
                    path: [...path, index],
                    stack,
                    replaced,
                });
                continue;
            }
        }

        if (hasTarget && targetValue !== undefined) {
            filled[index] = targetValue;
            continue;
        }

        if (hasSource) {
            filled[index] = cloneDeepValue({
                value: source[index],
                options: {
                    functionName: options.functionName,
                    circular: "preserve",
                    prototypeKeys: options.prototypeKeys,
                    prototypes: "strip",
                },
            });
        }
    }

    stack.pop();
    return filled;
}

/**
 * A target value stored on the copy.
 *
 * A back-edge to the input object becomes the copy being built. Every other
 * value stays shared.
 */
function copiedTargetValue({
    value,
    target,
    filled,
    replaced,
}: {
    value: unknown;
    target: object;
    filled: object;
    replaced: ReplacedTargetsType;
}): unknown {
    if (replacedTarget({ value, replaced }) === target) return filled;

    return value;
}

/**
 * The object a shallow-copied cycle still points at, or `value` itself.
 *
 * @param replaced - Input objects mapped to the copy that stands in for them.
 */
function replacedTarget({
    value,
    replaced,
}: {
    value: unknown;
    replaced: ReplacedTargetsType;
}): unknown {
    if (!isObjectLikeValue(value)) return value;

    return replaced.get(value) ?? value;
}

/**
 * The in-progress fill for this pair, when `target` is an object already on the stack.
 *
 * @returns The copy being built, or `undefined` when this pair is new.
 */
function activeFill({
    stack,
    target,
    source,
}: {
    stack: readonly FillFrameType[];
    target: unknown;
    source: unknown;
}): object | undefined {
    if (!isObjectLikeValue(target) || !isObjectLikeValue(source)) {
        return undefined;
    }

    return fillInProgress({ stack, target, source });
}

function fillInProgress({
    stack,
    target,
    source,
}: {
    stack: readonly FillFrameType[];
    target: object;
    source: object;
}): object | undefined {
    for (const frame of stack) {
        if (frame.target === target && frame.source === source) {
            return frame.filled;
        }
    }

    return undefined;
}
