import {
    lockObjectGraph,
    resolveLockArgument,
} from "../utils/lock-graph.util.js";

/**
 * Seals `value` and every nested object.
 *
 * Pass a value, or `{ value, circular }` when `circular` is an own key.
 * `{ value: something }` alone is data. Map and set contents are sealed.
 * Cycles are visited once. The same reference is returned. Primitives and
 * functions are returned as-is. Existing properties stay writable. The only
 * mutation is the seal itself.
 *
 * @param value - A value, or the options object.
 * @throws {@link RangeError} When `circular` is unknown, or when `circular` is `"throw"` and a cycle is found.
 */
export function sealDeep(value: unknown): unknown {
    const resolved = resolveLockArgument(value, "sealDeep");
    lockObjectGraph({
        functionName: "sealDeep",
        value: resolved.target,
        circular: resolved.circular,
        lock: Object.seal,
    });

    return resolved.target;
}
