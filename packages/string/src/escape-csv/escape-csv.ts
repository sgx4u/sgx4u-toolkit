import { readOptionalString } from "../utils/assertions.util.js";
import { formatExpectedError } from "@sgx4u/internal";

import { readStringCall } from "../utils/read-call.util.js";
import type { EscapeCSVOptionsType } from "./escape-csv.type.js";

/**
 * Quotes a CSV field when the field would otherwise split or break a line.
 *
 * The field is wrapped in double quotes when it contains `delimiter`, a
 * double quote, a carriage return, or a line feed. A double quote inside
 * the field is doubled. A field that needs no quotes is returned unchanged.
 * The input is not changed.
 *
 * @example
 * escapeCSV('say "hello"'); // "say ""hello"""
 */
export function escapeCSV(value: string): string;
/**
 * @returns The field, or `undefined` when `value` is not a string.
 * @throws {@link TypeError} When `delimiter` is present and is not a string.
 * @throws {@link RangeError} When `delimiter` is empty.
 */
export function escapeCSV(options: EscapeCSVOptionsType): string | undefined;
/** @returns The field, or `undefined` when the text is not a string. */
export function escapeCSV(valueOrOptions: unknown): string | undefined {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: readEscapeCSVOptions,
    });
    if (resolved === undefined) return undefined;

    return quoteField({
        value: resolved.value,
        delimiter: resolved.options.delimiter,
    });
}

/**
 * @param record - The options object, or an empty object for a bare string.
 * @returns The checked delimiter.
 */
function readEscapeCSVOptions(record: Record<string, unknown>): {
    delimiter: string;
} {
    const delimiter =
        readOptionalString({
            name: "delimiter",
            value: record.delimiter,
            functionName: "escapeCSV",
        }) ?? ",";
    if (delimiter.length === 0) {
        throw new RangeError(
            formatExpectedError(
                "escapeCSV",
                "delimiter",
                "a non-empty string",
                delimiter,
            ),
        );
    }

    return { delimiter };
}

/** @returns The field, with quotes when the field is not a plain token. */
function quoteField({
    value,
    delimiter,
}: {
    value: string;
    delimiter: string;
}): string {
    const doubled = value.replaceAll('"', '""');
    if (
        value.includes(delimiter) ||
        value.includes('"') ||
        value.includes("\r") ||
        value.includes("\n")
    ) {
        return `"${doubled}"`;
    }

    return doubled;
}
