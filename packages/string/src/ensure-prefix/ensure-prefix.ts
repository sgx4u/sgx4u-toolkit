import { readRequiredString } from "../utils/assertions.util.js";
import { readOptionsCall } from "../utils/read-call.util.js";
import type { EnsurePrefixOptionsType } from "./ensure-prefix.type.js";

/**
 * Returns `value` with `prefix` applied once.
 *
 * The input is not changed.
 *
 * @returns The new string, or `undefined` when `value` is not a string.
 * @throws {@link TypeError} When `prefix` is not a string.
 */
export function ensurePrefix(
    options: EnsurePrefixOptionsType,
): string | undefined {
    const resolved = readOptionsCall({
        options,
        readOptions: (record) => ({
            affix: readRequiredString({
                name: "prefix",
                value: record.prefix,
                functionName: "ensurePrefix",
            }),
        }),
    });
    if (resolved === undefined || typeof resolved.record.value !== "string") {
        return undefined;
    }

    const value = resolved.record.value;
    const affix = resolved.options.affix;

    return value.startsWith(affix) ? value : affix + value;
}
