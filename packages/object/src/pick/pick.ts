import {
    createDictionary,
    readOwnProperty,
    writeOwnProperty,
} from "../utils/dangerous-key.util.js";
import { isPlainObjectValue } from "../utils/value-kind.util.js";
import type { PickArgumentsType } from "./pick.type.js";

/**
 * Copies the named own keys onto a new object.
 *
 * Keys that are not own properties are left out. The result follows the
 * order of `keys`, without duplicates of a key that was already copied.
 * Arrays, primitives, `null`, functions, and class instances return
 * `undefined`. The input is not mutated. Nested values keep their
 * references.
 *
 * A dangerous own key is written with `Object.defineProperty`, so an
 * explicit pick of `__proto__`, `prototype`, or `constructor` does not
 * change `Object.prototype`.
 *
 * @returns The new object, or `undefined` when `object` is not a plain object or `keys` is not an array.
 */
export function pick(
    pickArguments: PickArgumentsType,
): Record<string, unknown> | undefined {
    if (
        !isPlainObjectValue(pickArguments.object) ||
        !Array.isArray(pickArguments.keys)
    ) {
        return undefined;
    }

    const result = createDictionary(pickArguments.object);
    for (const key of pickArguments.keys) {
        if (!isPropertyKey(key) || !Object.hasOwn(pickArguments.object, key)) {
            continue;
        }

        writeOwnProperty({
            target: result,
            key,
            value: readOwnProperty({ value: pickArguments.object, key }),
            prototypeKeys: "keep",
        });
    }

    return result;
}

/**
 * Whether `value` can be a property name.
 *
 * @returns `true` for a string, number, or symbol.
 */
function isPropertyKey(value: unknown): value is PropertyKey {
    const kind = typeof value;
    return kind === "string" || kind === "number" || kind === "symbol";
}
