import { readEnum, readRequiredString } from "../utils/assertions.util.js";
import { readOptionsCall } from "../utils/read-call.util.js";
import type { SplitOnceOptionsType } from "./split-once.type.js";
import { formatExpectedError } from "@sgx4u/internal";

/**
 * Splits `value` on the first or last `separator`.
 *
 * The separator is not included in either part. A missing separator returns
 * `undefined`. An empty separator throws, because it would match everywhere.
 * The input is not changed.
 *
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When `separator` is empty or `from` is unknown.
 */
export function splitOnce(
    options: SplitOnceOptionsType,
): [string, string] | undefined {
    const resolved = readOptionsCall({
        options,
        readOptions: (record) => {
            const separator = readRequiredString({
                name: "separator",
                value: record.separator,
                functionName: "splitOnce",
            });
            if (separator.length === 0) {
                throw new RangeError(
                    formatExpectedError(
                        "splitOnce",
                        "separator",
                        "a non-empty string",
                        "",
                    ),
                );
            }

            return {
                separator,
                from: readEnum({
                    name: "from",
                    value: record.from,
                    allowed: ["start", "end"] as const,
                    fallback: "start",
                    functionName: "splitOnce",
                }),
            };
        },
    });
    if (resolved === undefined || typeof resolved.record.value !== "string") {
        return undefined;
    }

    const value = resolved.record.value;
    const index =
        resolved.options.from === "end"
            ? value.lastIndexOf(resolved.options.separator)
            : value.indexOf(resolved.options.separator);
    if (index === -1) return undefined;

    return [
        value.slice(0, index),
        value.slice(index + resolved.options.separator.length),
    ];
}
