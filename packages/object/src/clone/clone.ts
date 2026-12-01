import { writeOwnProperty } from "../utils/dangerous-key.util.js";
import { cloneShallowValue } from "../utils/clone.util.js";
import { isErrorValue } from "../utils/value-kind.util.js";

/**
 * Copies `value` one level deep.
 *
 * Primitives, functions, `WeakMap`, and `WeakSet` are returned as-is. Arrays,
 * records, dates, maps, sets, and errors are new instances. Nested values are
 * shared. The input is not mutated.
 */
export function clone<Value>(value: Value): Value {
    if (isErrorValue(value)) return cloneShallowError(value) as Value;

    return cloneShallowValue(value);
}

/**
 * Copies an error's name, message, and own enumerable properties.
 *
 * Nested values, including `cause`, stay shared. The copy is a base `Error`,
 * so a subclass name is stored as its own property.
 */
function cloneShallowError(value: Error): Error {
    const cloned = new Error(value.message);
    Object.defineProperty(cloned, "name", {
        value: value.name,
        enumerable: false,
        writable: true,
        configurable: true,
    });
    if (typeof value.stack === "string") cloned.stack = value.stack;
    if (
        Object.hasOwn(value, "cause") &&
        !Object.prototype.propertyIsEnumerable.call(value, "cause")
    ) {
        Object.defineProperty(cloned, "cause", {
            value: (value as { cause?: unknown }).cause,
            enumerable: false,
            writable: true,
            configurable: true,
        });
    }

    for (const key of Object.keys(value)) {
        writeOwnProperty({
            functionName: "clone",
            target: cloned,
            key,
            value: (value as unknown as Record<string, unknown>)[key],
            prototypeKeys: "keep",
        });
    }

    return cloned;
}
