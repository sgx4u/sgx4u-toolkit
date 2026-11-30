import type { ReduceAsyncArgumentsType } from "./reduce-async.type.js";
import { typeError } from "../utils/errors.util.js";
import { assertFunction } from "../utils/iteratee.util.js";

/**
 * Reduces the array from left to right, waiting for each step.
 *
 * There is no concurrency. `initialValue` is required. An empty array
 * resolves to that value. The returned promise rejects when `array` is not
 * an array, when `reducer` is not a function, when `initialValue` is
 * missing, or when `signal` is aborted before the start or before an item.
 *
 * @throws {@link TypeError} When `array` is not an array, `reducer` is not a function, or `initialValue` is missing.
 */
export async function reduceAsync<Item, Result>(
    reduceAsyncArguments: ReduceAsyncArgumentsType<Item, Result>,
): Promise<Result> {
    if (reduceAsyncArguments === undefined || reduceAsyncArguments === null) {
        throw typeError({
            functionName: "reduceAsync",
            name: "array",
            requirement: "an array",
            received: undefined,
        });
    }

    const received = reduceAsyncArguments;
    const array = received.array;
    if (!Array.isArray(array)) {
        throw typeError({
            functionName: "reduceAsync",
            name: "array",
            requirement: "an array",
            received: array,
        });
    }

    assertFunction({
        functionName: "reduceAsync",
        name: "reducer",
        value: received.reducer,
    });
    if (received.initialValue === undefined) {
        throw typeError({
            functionName: "reduceAsync",
            name: "initialValue",
            requirement: "provided",
            received: undefined,
        });
    }

    const reducer = received.reducer;
    const signal = received.signal;
    if (signal?.aborted) {
        throw signal.reason;
    }

    let accumulator: Result = received.initialValue;
    for (let index = 0; index < array.length; index += 1) {
        if (signal?.aborted) {
            throw signal.reason;
        }
        accumulator = await reducer(
            accumulator,
            array[index] as Item,
            index,
            array,
        );
    }

    return accumulator;
}
