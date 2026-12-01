import {
    lockObjectGraph,
    resolveLockArgument,
} from "../utils/lock-graph.util.js";

/**
 * Prevents extensions on `value` and every nested object.
 *
 * Pass a value, or `{ value, circular }` when `circular` is an own key.
 * `{ value: something }` alone is data. Map and set contents are included.
 * Cycles are visited once. The same reference is returned. Primitives and
 * functions are returned as-is. Existing properties stay configurable. The
 * only mutation is `Object.preventExtensions`.
 *
 * @param value - A value, or the options object.
 * @throws {@link RangeError} When `circular` is unknown, or when `circular` is `"throw"` and a cycle is found.
 */
export function preventExtensionsDeep(value: unknown): unknown {
    const resolved = resolveLockArgument(value, "preventExtensionsDeep");
    lockObjectGraph({
        functionName: "preventExtensionsDeep",
        value: resolved.target,
        circular: resolved.circular,
        lock: Object.preventExtensions,
    });

    return resolved.target;
}
