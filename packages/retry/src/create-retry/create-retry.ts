import { retry, validateRetryOptions } from "../retry/retry.js";
import type {
    CreateRetryOptionsType,
    RetryInstanceType,
    RetryOptionsType,
} from "../retry/retry.type.js";
import { typeError } from "../utils/errors.util.js";

/**
 * Returns `retry` with `options` bound in as the defaults.
 *
 * A defined field on a later call replaces the stored default for that
 * call. An omitted field, or one set to `undefined`, keeps the stored
 * default. Two instances do not share option objects, and nothing is
 * written to module state. The package `retry` keeps its own defaults.
 * Validation runs now:
 * a bad option throws before the instance is returned. `run` is not bound;
 * each call supplies it.
 *
 * @throws {@link TypeError} When `options` is not an object, or an option has the wrong type.
 * @throws {@link RangeError} When a number option is out of range.
 * @example
 * const limited = createRetry({ retries: 1, jitter: "none" });
 * await limited.retry({ run: async () => "done" }); // "done"
 */
export function createRetry(
    options: CreateRetryOptionsType = {},
): RetryInstanceType {
    if (
        options === null ||
        typeof options !== "object" ||
        Array.isArray(options)
    ) {
        throw typeError({
            functionName: "createRetry",
            name: "options",
            requirement: "an object",
            received: options,
        });
    }

    validateRetryOptions(options, "createRetry");
    const bound = copyRetryOptions(options);

    return {
        retry<Value>(callOptions: RetryOptionsType<Value>): Promise<Value> {
            return retry(mergeRetryOptions(bound, callOptions));
        },
    };
}

function copyRetryOptions(
    options: CreateRetryOptionsType,
): CreateRetryOptionsType {
    const copy: CreateRetryOptionsType = {};
    const names = Object.keys(options) as Array<keyof CreateRetryOptionsType>;
    for (const name of names) {
        const value = options[name];
        if (value !== undefined) {
            Object.assign(copy, { [name]: value });
        }
    }

    return copy;
}

function mergeRetryOptions<Value>(
    bound: CreateRetryOptionsType,
    callOptions: RetryOptionsType<Value>,
): RetryOptionsType<Value> {
    const merged: RetryOptionsType<Value> = {
        ...bound,
        run: callOptions.run,
    };
    const names = Object.keys(callOptions) as Array<
        keyof RetryOptionsType<Value>
    >;
    for (const name of names) {
        if (name === "run") continue;
        const value = callOptions[name];
        if (value !== undefined) {
            Object.assign(merged, { [name]: value });
        }
    }

    return merged;
}
