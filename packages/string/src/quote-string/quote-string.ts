import { readEnum } from "../utils/assertions.util.js";
import { readStringCall } from "../utils/read-call.util.js";
import type { QuoteStringOptionsType } from "./quote-string.type.js";

const quoteStyles = ["double", "single", "backtick"] as const;

const quotes = { double: '"', single: "'", backtick: "`" } as const;

/**
 * Wraps `value` in quotes and escapes that quote and backslashes inside it.
 *
 * The default style is a double quote. The input is not changed.
 *
 * @returns The quoted string, or `undefined` when `value` is not a string.
 * @throws {@link RangeError} When `style` is unknown.
 * @throws {@link TypeError} When `style` is present and is not a string.
 */
export function quoteString(value: string): string | undefined;
/** @returns The quoted string, or `undefined` when `value` is not a string. */
export function quoteString(
    options: QuoteStringOptionsType,
): string | undefined;
/** @returns The quoted string, or `undefined` when `value` is not a string. */
export function quoteString(valueOrOptions: unknown): string | undefined {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: (record) => ({
            style: readEnum({
                name: "style",
                value: record.style,
                allowed: quoteStyles,
                fallback: "double",
                functionName: "quoteString",
            }),
        }),
    });
    if (resolved === undefined) return undefined;

    const quote = quotes[resolved.options.style];
    const body = resolved.value
        .replace(/\\/gu, "\\\\")
        .replaceAll(quote, `\\${quote}`);
    return quote + body + quote;
}
