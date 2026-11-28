import { findIndex } from "../index-of-match/index-of-match.js";
import type { IndexOfMatchOptionsType } from "../index-of-match/index-of-match.type.js";

/**
 * Returns the last unit index of `search`, or -1 when it is missing.
 *
 * A non-string `value` returns `undefined`. The input is not changed.
 */
export function lastIndexOfMatch(
    options: IndexOfMatchOptionsType,
): number | undefined {
    return findIndex({ options, last: true });
}
