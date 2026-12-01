import type { ReadingTimeType } from "../types/string-unit.type.js";
import { readFiniteNumber } from "../utils/assertions.util.js";
import { formatExpectedError } from "@sgx4u/internal";

import { readStringCall } from "../utils/read-call.util.js";
import { splitIntoWords } from "../utils/words.util.js";
import type { GetReadingTimeOptionsType } from "./get-reading-time.type.js";

export type { GetReadingTimeOptionsType } from "./get-reading-time.type.js";
export type { ReadingTimeType } from "../types/string-unit.type.js";

/**
 * Estimates how long `value` takes to read.
 *
 * `words` comes from the same split as `splitIntoWords`. `minutes` is
 * `words / wordsPerMinute` and may be fractional. The default pace is 200
 * words per minute. A non-string returns `undefined`. The input is not
 * changed.
 *
 * @throws {@link TypeError} When `wordsPerMinute` is present and is not a number.
 * @throws {@link RangeError} When `wordsPerMinute` is not finite or is not greater than 0.
 */
export function getReadingTime(value: string): ReadingTimeType | undefined;
/** @returns The estimate, or `undefined` when `value` is not a string. */
export function getReadingTime(
    options: GetReadingTimeOptionsType,
): ReadingTimeType | undefined;
/** @returns The estimate, or `undefined` when `value` is not a string. */
export function getReadingTime(
    valueOrOptions: unknown,
): ReadingTimeType | undefined {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: (record) => {
            const wordsPerMinute = readFiniteNumber({
                name: "wordsPerMinute",
                value: record.wordsPerMinute,
                fallback: 200,
                functionName: "getReadingTime",
            });
            if (wordsPerMinute <= 0) {
                throw new RangeError(
                    formatExpectedError(
                        "getReadingTime",
                        "wordsPerMinute",
                        "a number greater than 0",
                        wordsPerMinute,
                    ),
                );
            }

            return { wordsPerMinute };
        },
    });
    if (resolved === undefined) return undefined;

    const words = splitIntoWords({ value: resolved.value }).length;
    return {
        words,
        minutes: words / resolved.options.wordsPerMinute,
    };
}
