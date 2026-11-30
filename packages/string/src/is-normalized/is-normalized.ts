import { readEnum } from "../utils/assertions.util.js";
import { readStringCall } from "../utils/read-call.util.js";
import type { IsNormalizedOptionsType } from "./is-normalized.type.js";

const unicodeForms = ["NFC", "NFD", "NFKC", "NFKD"] as const;

/**
 * Reports whether `value` is already in the requested normalization form.
 *
 * The check is `value === value.normalize(form)`. An empty string is
 * normalized. A non-string returns `false`. The input is not changed.
 *
 * @throws {@link RangeError} When `form` is not `NFC`, `NFD`, `NFKC`, or `NFKD`.
 * @throws {@link TypeError} When `form` is present and is not a string.
 * @example
 * isNormalized("é"); // true
 */
export function isNormalized(value: string): boolean;
export function isNormalized(options: IsNormalizedOptionsType): boolean;
export function isNormalized(valueOrOptions: unknown): boolean {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: (record) => ({
            form: readEnum({
                name: "form",
                value: record.form,
                allowed: unicodeForms,
                fallback: "NFC",
                functionName: "isNormalized",
            }),
        }),
    });
    if (resolved === undefined) return false;

    return resolved.value === resolved.value.normalize(resolved.options.form);
}
