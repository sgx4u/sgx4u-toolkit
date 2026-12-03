import { maximumTimerDelayMilliseconds } from "../constants/retry-defaults.constants.js";
import { assertNonNegativeNumber } from "../utils/assert-number.util.js";
import { createAbortScope, runWithAbort } from "../utils/abort-scope.util.js";
import { typeError } from "../utils/errors.util.js";
import type { WithTimeoutOptionsType } from "./with-timeout.type.js";

/**
 * Runs `run` and rejects when `timeout` elapses.
 *
 * The rejection is a `TimeoutError` `DOMException`. The signal passed to
 * `run` aborts at the same time. A caller `signal` that aborts first
 * rejects with `signal.reason` instead. The timer is cleared when the
 * attempt settles, including when `run` throws.
 *
 * @throws {@link TypeError} When `run` is not a function, `signal` is not an `AbortSignal`, or `options` is not an object.
 * @throws {@link RangeError} When `timeout` is negative or not finite.
 * @example
 * await withTimeout({ run: async () => "done", timeout: 1_000 }); // "done"
 */
export function withTimeout<Value>(
    options: WithTimeoutOptionsType<Value>,
): Promise<Value> {
    if (options === null || typeof options !== "object") {
        throw typeError({
            functionName: "withTimeout",
            name: "options",
            requirement: "an object",
            received: options,
        });
    }

    if (typeof options.run !== "function") {
        throw typeError({
            functionName: "withTimeout",
            name: "options.run",
            requirement: "a function",
            received: options.run,
        });
    }

    const timeout = assertNonNegativeNumber({
        functionName: "withTimeout",
        name: "options.timeout",
        value: options.timeout,
        maximum: maximumTimerDelayMilliseconds,
    });

    if (
        options.signal !== undefined &&
        !(options.signal instanceof AbortSignal)
    ) {
        throw typeError({
            functionName: "withTimeout",
            name: "options.signal",
            requirement: "an AbortSignal",
            received: options.signal,
        });
    }

    const scope = createAbortScope({
        signals: options.signal === undefined ? [] : [options.signal],
        timeout,
    });

    return runWithAbort(() => options.run(scope.signal), scope.signal).finally(
        () => {
            scope.clear();
        },
    );
}
