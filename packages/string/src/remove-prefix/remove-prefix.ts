import { readRequiredString } from "../utils/assertions.util.js";
import { readOptionsCall } from "../utils/read-call.util.js";
import type { RemovePrefixOptionsType } from "./remove-prefix.type.js";

/**
 * Removes `prefix` from the start of `value` when it is present.
 *
 * The input is not changed.
 *
 * @returns The new string, or `undefined` when `value` is not a string.
 * @throws {@link TypeError} When `prefix` is not a string.
 */
export function removePrefix(
    options: RemovePrefixOptionsType,
): string | undefined {
    const resolved = readOptionsCall({
        options,
        readOptions: (record) => ({
            affix: readRequiredString({
                name: "prefix",
                value: record.prefix,
                functionName: "removePrefix",
            }),
        }),
    });
    if (resolved === undefined || typeof resolved.record.value !== "string") {
        return undefined;
    }

    const value = resolved.record.value;
    const affix = resolved.options.affix;

    return value.startsWith(affix) ? value.slice(affix.length) : value;
}
