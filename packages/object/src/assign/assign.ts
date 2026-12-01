import {
    readOwnProperty,
    writeOwnProperty,
} from "../utils/dangerous-key.util.js";
import { isObjectLikeValue } from "../utils/value-kind.util.js";
import type { AssignArgumentsType } from "./assign.type.js";

/**
 * Copies enumerable string keys into a new object.
 *
 * Later object-like items overwrite earlier keys. Arrays contribute their
 * index keys. Dangerous keys (`__proto__`, `prototype`, and `constructor`)
 * are skipped, so they cannot change `Object.prototype`. An empty list, or
 * a list made only of primitives, returns `{}`. The inputs are not mutated.
 *
 * @returns The merged object, or `undefined` when `objects` is not an array.
 */
export function assign(
    assignArguments: AssignArgumentsType,
): Record<string, unknown> | undefined {
    if (
        !isObjectLikeValue(assignArguments) ||
        !Array.isArray(assignArguments.objects)
    ) {
        return undefined;
    }

    const result: Record<string, unknown> = {};
    for (const item of assignArguments.objects) {
        if (!isObjectLikeValue(item)) {
            continue;
        }

        copyEnumerableKeys({ target: result, source: item });
    }

    return result;
}

/**
 * Copies own enumerable string keys onto `target`.
 *
 * @param target - The object that receives the keys. It is mutated.
 * @param source - The object whose keys are copied. It is not mutated.
 */
function copyEnumerableKeys({
    target,
    source,
}: {
    target: Record<string, unknown>;
    source: object;
}): void {
    for (const key of Object.keys(source)) {
        writeOwnProperty({
            functionName: "assign",
            target,
            key,
            value: readOwnProperty({ value: source, key }),
            prototypeKeys: "skip",
        });
    }
}
