import { readEnum, readRequiredString } from "../utils/assertions.util.js";
import { readOptionsCall } from "../utils/read-call.util.js";
import type { GetSubstringAfterLastOptionsType } from "./get-substring-after-last.type.js";

/**
 * Returns the text after the last `separator`.
 *
 * `missing: "empty"` returns `""` when the separator is absent.
 * `missing: "whole"` returns `value`. The input is not changed.
 *
 * @returns The piece, or `undefined` when `value` is not a string.
 * @throws {@link TypeError} When `separator` is not a string.
 * @throws {@link RangeError} When `missing` is not `"empty"` or `"whole"`.
 */
export function getSubstringAfterLast(
    options: GetSubstringAfterLastOptionsType,
): string | undefined {
    const resolved = readOptionsCall({
        options,
        readOptions: (record) => ({
            separator: readRequiredString({
                name: "separator",
                value: record.separator,
                functionName: "getSubstringAfterLast",
            }),
            missing: readEnum({
                name: "missing",
                value: record.missing,
                allowed: ["empty", "whole"] as const,
                fallback: "empty",
                functionName: "getSubstringAfterLast",
            }),
        }),
    });
    if (resolved === undefined || typeof resolved.record.value !== "string") {
        return undefined;
    }

    const value = resolved.record.value;
    const separator = resolved.options.separator;
    const index = value.lastIndexOf(separator);
    const missing = resolved.options.missing === "whole" ? value : "";

    return index === -1 ? missing : value.slice(index + separator.length);
}
