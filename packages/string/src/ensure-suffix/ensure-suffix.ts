import { readRequiredString } from "../utils/assertions.util.js";
import { readOptionsCall } from "../utils/read-call.util.js";
import type { EnsureSuffixOptionsType } from "./ensure-suffix.type.js";

/**
 * Returns `value` with `suffix` applied once.
 *
 * The input is not changed.
 *
 * @returns The new string, or `undefined` when `value` is not a string.
 * @throws {@link TypeError} When `suffix` is not a string.
 */
export function ensureSuffix(
    options: EnsureSuffixOptionsType,
): string | undefined {
    const resolved = readOptionsCall({
        options,
        readOptions: (record) => ({
            affix: readRequiredString({
                name: "suffix",
                value: record.suffix,
                functionName: "ensureSuffix",
            }),
        }),
    });
    if (resolved === undefined || typeof resolved.record.value !== "string") {
        return undefined;
    }

    const value = resolved.record.value;
    const affix = resolved.options.affix;

    return value.endsWith(affix) ? value : value + affix;
}
