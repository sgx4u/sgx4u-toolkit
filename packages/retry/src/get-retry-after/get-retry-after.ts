import { assertFiniteNumber } from "../utils/assert-number.util.js";
import { readRetryAfter } from "../utils/retry-after.util.js";
import type { GetRetryAfterOptionsType } from "./get-retry-after.type.js";

/**
 * Returns the `Retry-After` delay in milliseconds.
 *
 * `retry-after-ms` is milliseconds and is used first. `Retry-After` is
 * delta-seconds or an HTTP date, compared with `now`. A negative number or
 * a date in the past returns 0. Malformed text returns `undefined`. A
 * string argument is the `Retry-After` value itself, so `"1500"` is 1500
 * seconds. `null` and `undefined` return `undefined`.
 *
 * @throws {@link TypeError} When `now` is not a number.
 * @throws {@link RangeError} When `now` is not finite.
 * @example
 * getRetryAfter("2", { now: 0 }); // 2000
 */
export function getRetryAfter(
    source: Response | Headers | string | null | undefined,
    options?: GetRetryAfterOptionsType,
): number | undefined {
    const now =
        options?.now === undefined
            ? Date.now()
            : assertFiniteNumber({
                  functionName: "getRetryAfter",
                  name: "options.now",
                  value: options.now,
              });

    return readRetryAfter({ source, now })?.delay;
}
