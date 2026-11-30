import { readOwnProperty } from "../utils/dangerous-key.util.js";
import { assertFunction } from "../utils/describe-received.util.js";
import { isPlainObjectValue } from "../utils/value-kind.util.js";
import type { TransformObjectArgumentsType } from "./transform-object.type.js";

/**
 * Reduces the own enumerable string keys of a plain object.
 *
 * `transformer` is called in insertion order. The accumulator is not copied.
 * A value that is not a plain object returns `undefined`. The input object
 * is not mutated.
 *
 * @typeParam Accumulator - The accumulator type.
 * @throws {@link TypeError} When `transformer` is not a function.
 */
export function transformObject<Accumulator>(
    transformObjectArguments: TransformObjectArgumentsType<Accumulator>,
): Accumulator | undefined {
    assertFunction({
        value: transformObjectArguments.transformer,
        name: "transformer",
    });
    if (!isPlainObjectValue(transformObjectArguments.object)) return undefined;

    let accumulator = transformObjectArguments.initial;
    for (const key of Object.keys(transformObjectArguments.object)) {
        accumulator = transformObjectArguments.transformer(
            accumulator,
            readOwnProperty({ value: transformObjectArguments.object, key }),
            key,
            transformObjectArguments.object,
        );
    }

    return accumulator;
}
