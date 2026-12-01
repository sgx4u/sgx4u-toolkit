import { readBoolean, readOptionalString } from "../utils/assertions.util.js";
import { readStringCall } from "../utils/read-call.util.js";
import type { HighlightMatchesOptionsType } from "./highlight-matches.type.js";

/**
 * Wraps literal matches of `query` with `prefix` and `suffix`.
 *
 * The query is matched against the original text. When `escapeValue` is
 * true, each text segment is escaped after the match, so `&`, `<`, `>`,
 * `"`, and `'` in the source become entities and the result can be
 * inserted into HTML. The prefix and suffix are inserted as given. An
 * empty query does not wrap anything. A non-string `value` returns
 * `undefined`. The input is not changed.
 *
 * @param value - No query means the escaped text.
 * @throws {@link TypeError} When an option has the wrong type.
 */
export function highlightMatches(value: string): string | undefined;
/** @returns The marked string, or `undefined` when `value` is not a string. */
export function highlightMatches(
    options: HighlightMatchesOptionsType,
): string | undefined;
/** @returns The marked string, or `undefined` when `value` is not a string. */
export function highlightMatches(valueOrOptions: unknown): string | undefined {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: (record) => ({
            query:
                readOptionalString({
                    name: "query",
                    value: record.query,
                    functionName: "highlightMatches",
                }) ?? "",
            prefix:
                readOptionalString({
                    name: "prefix",
                    value: record.prefix,
                    functionName: "highlightMatches",
                }) ?? "<mark>",
            suffix:
                readOptionalString({
                    name: "suffix",
                    value: record.suffix,
                    functionName: "highlightMatches",
                }) ?? "</mark>",
            ignoreCase: readBoolean({
                name: "ignoreCase",
                value: record.ignoreCase,
                fallback: true,
                functionName: "highlightMatches",
            }),
            escapeValue: readBoolean({
                name: "escapeValue",
                value: record.escapeValue,
                fallback: true,
                functionName: "highlightMatches",
            }),
        }),
    });
    if (resolved === undefined) return undefined;

    return wrapMatches({
        source: resolved.value,
        query: resolved.options.query,
        prefix: resolved.options.prefix,
        suffix: resolved.options.suffix,
        ignoreCase: resolved.options.ignoreCase,
        escapeValue: resolved.options.escapeValue,
    });
}

/**
 * Builds the marked string from the original text.
 *
 * @param query - An empty query wraps nothing.
 * @param prefix - Text inserted before each match.
 * @param suffix - Text inserted after each match.
 * @param ignoreCase - When `true`, matching ignores case.
 * @param escapeValue - When `true`, text segments are HTML-escaped.
 */
function wrapMatches({
    source,
    query,
    prefix,
    suffix,
    ignoreCase,
    escapeValue,
}: {
    source: string;
    query: string;
    prefix: string;
    suffix: string;
    ignoreCase: boolean;
    escapeValue: boolean;
}): string {
    const render = (text: string): string =>
        escapeValue ? escapeText(text) : text;
    if (query.length === 0) return render(source);

    const expression = new RegExp(
        escapeForExpression(query),
        ignoreCase ? "giu" : "gu",
    );
    let result = "";
    let cursor = 0;
    for (const match of source.matchAll(expression)) {
        const index = match.index;
        const matched = match[0];
        result += render(source.slice(cursor, index));
        result += prefix;
        result += render(matched);
        result += suffix;
        cursor = index + matched.length;
    }
    result += render(source.slice(cursor));
    return result;
}

/** Escapes the five ASCII characters that start HTML markup. */
function escapeText(text: string): string {
    return text
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}

/** Escapes a literal string for use inside a regular expression. */
function escapeForExpression(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
}
