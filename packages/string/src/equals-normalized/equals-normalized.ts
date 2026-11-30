import { readEnum } from "../utils/assertions.util.js";
import { readOptionsCall } from "../utils/read-call.util.js";
import type { EqualsNormalizedOptionsType } from "./equals-normalized.type.js";

const forms = ["NFC", "NFD", "NFKC", "NFKD"] as const;

/**
 * Reports whether two strings are equal after Unicode normalization.
 *
 * The default form is NFC. A non-string returns `false`. The inputs are not changed.
 *
 * @throws {@link TypeError} When `form` is present and is not a string.
 * @throws {@link RangeError} When `form` is unknown.
 * @example
 * equalsNormalized({ first: "é", second: "e\u0301" }); // true
 */
export function equalsNormalized(
    options: EqualsNormalizedOptionsType,
): boolean {
    const resolved = readOptionsCall({
        options,
        readOptions: (record) => ({
            form: readEnum({
                name: "form",
                value: record.form,
                allowed: forms,
                fallback: "NFC",
                functionName: "equalsNormalized",
            }),
        }),
    });
    if (
        resolved === undefined ||
        typeof resolved.record.first !== "string" ||
        typeof resolved.record.second !== "string"
    )
        return false;

    return (
        resolved.record.first.normalize(resolved.options.form) ===
        resolved.record.second.normalize(resolved.options.form)
    );
}
