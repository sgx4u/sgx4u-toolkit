import { formatExpectedError } from "@sgx4u/internal";

import { readOptionsCall } from "../utils/read-call.util.js";
import type { MatchesOptionsType } from "./matches.type.js";

/**
 * Reports whether `value` matches `pattern`.
 *
 * A string pattern is a literal substring test. A `RegExp` is tested on a
 * copy, so the caller's `lastIndex` is not changed. A non-string returns
 * `false` and does not throw. The input is not changed.
 *
 * @throws {@link TypeError} When `pattern` is neither a string nor a `RegExp`.
 */
export function matches(options: MatchesOptionsType): boolean {
    const resolved = readOptionsCall({
        options,
        readOptions: (record) => ({
            pattern: readPattern(record.pattern),
        }),
    });
    if (resolved === undefined || typeof resolved.record.value !== "string") {
        return false;
    }

    const pattern = resolved.options.pattern;
    if (typeof pattern === "string") {
        return resolved.record.value.includes(pattern);
    }

    const copy = new RegExp(pattern.source, pattern.flags);

    return copy.test(resolved.record.value);
}

/**
 * Reads a string or `RegExp` pattern.
 *
 * @throws {@link TypeError} When `value` is neither a string nor a `RegExp`.
 */
function readPattern(value: unknown): string | RegExp {
    if (typeof value === "string" || value instanceof RegExp) return value;

    throw new TypeError(
        formatExpectedError(
            "matches",
            "pattern",
            "a string or a regular expression",
            value,
        ),
    );
}
