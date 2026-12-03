import { formatExpectedError } from "@sgx4u/internal";
import { parseHTMLFragment } from "@sgx4u/string/html-parser";

import { applyTokenBudget } from "./apply-token-budget.js";
import { alwaysDroppedElementNames } from "./element-names.js";
import { applyLlmPreset, llmDroppedElementNames } from "./llm-preset.js";
import {
    emptySettings,
    mergeSettings,
    readSettings,
    type ConversionSettingsType,
} from "./read-settings.js";
import { renderDocument } from "./render-blocks.js";
import type { RenderOptionsType } from "./render-inline.js";
import type {
    ToMarkdownArgumentsType,
    ToMarkdownResultType,
} from "./to-markdown.type.js";

const functionName = "toMarkdown";

/**
 * Converts HTML to Markdown without a DOM.
 *
 * Runs synchronously on every runtime. Malformed HTML never throws: the
 * tolerant parser in `@sgx4u/string/html-parser` repairs it first.
 * Scripts, styles, embedded documents, and comments are removed.
 *
 * @returns The Markdown, without a trailing newline. Empty for HTML with no visible content.
 * @throws {TypeError} When `html` is neither a string nor an options object.
 * @example
 * toMarkdown("<h1>Hi</h1><p>A <b>bold</b> move.</p>");
 * // "# Hi\n\nA **bold** move."
 */
export function toMarkdown(html: string): string;
/**
 * Converts HTML to Markdown with options.
 *
 * With `maxTokens` the Markdown is trimmed to the budget. The result
 * always has the same four fields.
 *
 * @throws {TypeError} When `html` is not a string, or `preset`, `baseUrl`, `dropElements`, `countTokens`, or `truncationMarker` has the wrong type.
 * @throws {RangeError} When `baseUrl` is not an absolute URL, `preset` is not `"default"` or `"llm"`, `maxTokens` or `minimumCodeLines` is not a positive integer, `countTokens` returns a bad number, or the marker does not fit in `maxTokens`.
 */
export function toMarkdown(
    toMarkdownArguments: ToMarkdownArgumentsType,
): ToMarkdownResultType;
export function toMarkdown(
    htmlOrArguments: string | ToMarkdownArgumentsType,
): string | ToMarkdownResultType {
    return convertWithDefaults(emptySettings, htmlOrArguments);
}

/**
 * Runs one `toMarkdown` call on top of settings that were stored earlier.
 *
 * `createMarkdownConverter` passes what it stored. The package function
 * passes nothing, so both share one code path and one set of errors.
 */
export function convertWithDefaults(
    stored: ConversionSettingsType,
    htmlOrArguments: string | ToMarkdownArgumentsType,
): string | ToMarkdownResultType {
    if (typeof htmlOrArguments === "string") {
        return convertToString(htmlOrArguments, stored);
    }
    if (
        typeof htmlOrArguments !== "object" ||
        htmlOrArguments === null ||
        Array.isArray(htmlOrArguments)
    ) {
        throw new TypeError(
            formatExpectedError(
                functionName,
                "html",
                "a string or an options object",
                htmlOrArguments,
            ),
        );
    }

    const { html } = htmlOrArguments;
    if (typeof html !== "string") {
        throw new TypeError(
            formatExpectedError(functionName, "options.html", "a string", html),
        );
    }
    const settings = mergeSettings(
        stored,
        readSettings(htmlOrArguments, functionName, "options"),
    );

    return applyTokenBudget(renderHtml(html, settings), settings, functionName);
}

function convertToString(
    html: string,
    settings: ConversionSettingsType,
): string {
    const markdown = renderHtml(html, settings);

    return settings.maxTokens === undefined
        ? markdown
        : applyTokenBudget(markdown, settings, functionName).markdown;
}

function renderHtml(html: string, settings: ConversionSettingsType): string {
    const preset = settings.preset ?? "default";
    const options: RenderOptionsType = {
        baseUrl: settings.baseUrl,
        droppedElementNames: new Set([
            ...alwaysDroppedElementNames,
            ...(preset === "llm" ? llmDroppedElementNames : []),
            ...(settings.dropElements ?? []),
        ]),
    };
    const nodes = parseHTMLFragment(html).children;

    return renderDocument(
        preset === "llm"
            ? applyLlmPreset(nodes, options.droppedElementNames)
            : nodes,
        options,
    );
}
