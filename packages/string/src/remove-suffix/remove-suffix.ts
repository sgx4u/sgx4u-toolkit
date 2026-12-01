import { readRequiredString } from "../utils/assertions.util.js";
import { readOptionsCall } from "../utils/read-call.util.js";
import type { RemoveSuffixOptionsType } from "./remove-suffix.type.js";

/**
 * Removes `suffix` from the end of `value` when it is present.
 *
 * The input is not changed.
 *
 * @returns The new string, or `undefined` when `value` is not a string.
 * @throws {@link TypeError} When `suffix` is not a string.
 */
export function removeSuffix(
    options: RemoveSuffixOptionsType,
): string | undefined {
    const resolved = readOptionsCall({
        options,
        readOptions: (record) => ({
            affix: readRequiredString({
                name: "suffix",
                value: record.suffix,
                functionName: "removeSuffix",
            }),
        }),
    });
    if (resolved === undefined || typeof resolved.record.value !== "string") {
        return undefined;
    }

    const value = resolved.record.value;
    const affix = resolved.options.affix;

    return value.endsWith(affix)
        ? value.slice(0, value.length - affix.length)
        : value;
}
