import { readArgumentRecord } from "../utils/argument-record.util.js";
import { readOwnProperty } from "../utils/dangerous-key.util.js";
import { formatExpectedError } from "@sgx4u/internal";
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
 * A missing or non-object arguments value raises `TypeError`.
 *
 * @typeParam Accumulator - The accumulator type.
 * @throws {@link TypeError} When the arguments value is not an object, or when `transformer` is not a function.
 */
export function transformObject<Accumulator>(
    transformObjectArguments: TransformObjectArgumentsType<Accumulator>,
): Accumulator | undefined {
    const resolved = readArgumentRecord<
        TransformObjectArgumentsType<Accumulator>
    >(transformObjectArguments);
    if (resolved === undefined) {
        throw new TypeError(
            formatExpectedError(
                "transformObject",
                "transformObjectArguments",
                "a plain object",
                transformObjectArguments,
            ),
        );
    }

    assertFunction({
        functionName: "transformObject",
        value: resolved.transformer,
        name: "transformer",
    });
    if (!isPlainObjectValue(resolved.object)) return undefined;

    let accumulator = resolved.initial;
    for (const key of Object.keys(resolved.object)) {
        accumulator = resolved.transformer(
            accumulator,
            readOwnProperty({ value: resolved.object, key }),
            key,
            resolved.object,
        );
    }

    return accumulator;
}
