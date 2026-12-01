import {
    readOptionalString,
    readRequiredString,
} from "../utils/assertions.util.js";
import { readOptionsCall } from "../utils/read-call.util.js";
import type { SurroundOptionsType } from "./surround.type.js";

/**
 * Wraps `value` with `prefix` and `suffix`.
 *
 * `suffix` defaults to `prefix`. The input is not changed.
 *
 * @returns The wrapped string, or `undefined` when `value` is not a string.
 * @throws {@link TypeError} When `prefix` or `suffix` is not a string.
 */
export function surround(options: SurroundOptionsType): string | undefined {
    const resolved = readOptionsCall({
        options,
        readOptions: (record) => ({
            prefix: readRequiredString({
                name: "prefix",
                value: record.prefix,
                functionName: "surround",
            }),
            suffix: readOptionalString({
                name: "suffix",
                value: record.suffix,
                functionName: "surround",
            }),
        }),
    });
    if (resolved === undefined || typeof resolved.record.value !== "string") {
        return undefined;
    }

    const suffix = resolved.options.suffix ?? resolved.options.prefix;

    return resolved.options.prefix + resolved.record.value + suffix;
}
