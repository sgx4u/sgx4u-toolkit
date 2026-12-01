import {
    lockObjectGraph,
    resolveLockArgument,
} from "../utils/lock-graph.util.js";

/**
 * Freezes `value` and every nested object.
 *
 * Pass a value, or `{ value, circular }` when `circular` is an own key.
 * `{ value: something }` alone is data: the object that owns `value` is
 * frozen. Map and set contents are frozen. Cycles are visited once. The
 * same reference is returned. Primitives and functions are returned as-is.
 * The only mutation is the freeze itself.
 *
 * @param value - A value, or the options object.
 * @throws {@link RangeError} When `circular` is unknown, or when `circular` is `"throw"` and a cycle is found.
 */
export function freezeDeep(value: unknown): unknown {
    const resolved = resolveLockArgument(value, "freezeDeep");
    lockObjectGraph({
        functionName: "freezeDeep",
        value: resolved.target,
        circular: resolved.circular,
        lock: Object.freeze,
    });

    return resolved.target;
}
