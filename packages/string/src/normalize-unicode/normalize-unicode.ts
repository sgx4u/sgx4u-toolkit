import { readEnum } from "../utils/assertions.util.js";
import { readStringCall } from "../utils/read-call.util.js";
import type { NormalizeUnicodeOptionsType } from "./normalize-unicode.type.js";

const forms = ["NFC", "NFD", "NFKC", "NFKD"] as const;

/**
 * Returns `value` in the requested Unicode normalization form.
 *
 * The default form is NFC. The input is not changed.
 *
 * @returns The normalized string, or `undefined` when `value` is not a string.
 * @throws {@link RangeError} When `form` is not a known form.
 * @throws {@link TypeError} When `form` is present and is not a string.
 * @example
 * normalizeUnicode("é"); // "é"
 */
export function normalizeUnicode(value: string): string | undefined;
/** @returns The normalized string, or `undefined` when `value` is not a string. */
export function normalizeUnicode(
    options: NormalizeUnicodeOptionsType,
): string | undefined;
/** @returns The normalized string, or `undefined` when `value` is not a string. */
export function normalizeUnicode(valueOrOptions: unknown): string | undefined {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: (record) => ({
            form: readEnum({
                name: "form",
                value: record.form,
                allowed: forms,
                fallback: "NFC",
                functionName: "normalizeUnicode",
            }),
        }),
    });
    if (resolved === undefined) return undefined;

    return resolved.value.normalize(resolved.options.form);
}
