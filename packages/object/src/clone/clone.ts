import { cloneShallowValue } from "../utils/clone.util.js";

/**
 * Copies `value` one level deep.
 *
 * Primitives, functions, `WeakMap`, and `WeakSet` are returned as-is. Arrays,
 * records, dates, and other containers are new instances. Nested values are
 * shared. The input is not mutated.
 */
export function clone<Value>(value: Value): Value {
    return cloneShallowValue(value);
}
