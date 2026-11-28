import { readOwnProperty } from "../utils/dangerous-key.util.js";
import { assertFunction } from "../utils/describe-received.util.js";
import { isPlainObjectValue } from "../utils/value-kind.util.js";
import type { TransformObjectParamsType } from "./transform-object.type.js";

/**
 * Reduces the own enumerable string keys of a plain object.
 *
 * `transformer` is called in insertion order. The accumulator is not copied.
 * A value that is not a plain object returns `undefined`. The input object
 * is not mutated.
 *
 * @typeParam A - The accumulator type.
 * @throws {TypeError} When `transformer` is not a function.
 */
export function transformObject<A>(
    params: TransformObjectParamsType<A>,
): A | undefined {
    assertFunction({ value: params.transformer, name: "transformer" });
    if (!isPlainObjectValue(params.object)) return undefined;
    let accumulator = params.initial;
    for (const key of Object.keys(params.object)) {
        accumulator = params.transformer(
            accumulator,
            readOwnProperty({ value: params.object, key }),
            key,
            params.object,
        );
    }
    return accumulator;
}
