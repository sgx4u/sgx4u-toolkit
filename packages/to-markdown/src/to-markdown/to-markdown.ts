import { formatExpectedError } from "@sgx4u/internal";
import { parseHTMLFragment } from "@sgx4u/string/html-parser";

import { alwaysDroppedElementNames } from "./element-names.js";
import { applyLLMPreset, llmDroppedElementNames } from "./llm-preset.js";
import { renderDocument } from "./render-blocks.js";
import type { RenderOptionsType } from "./render-inline.js";
import type {
    ToMarkdownArgumentsType,
    ToMarkdownPresetType,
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
 * @throws {TypeError} When `html` is not a string, `preset` is not a string, or `baseURL` or `dropElements` has the wrong type.
 * @throws {RangeError} When `baseURL` is not an absolute URL, or `preset` is not `"default"` or `"llm"`.
 */
export function toMarkdown(
    toMarkdownArguments: ToMarkdownArgumentsType,
): ToMarkdownResultType;
export function toMarkdown(
    htmlOrArguments: string | ToMarkdownArgumentsType,
): string | ToMarkdownResultType {
    if (typeof htmlOrArguments === "string") {
        return convert(
            htmlOrArguments,
            {
                droppedElementNames: new Set(alwaysDroppedElementNames),
                baseURL: undefined,
            },
            "default",
        );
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

    const preset = readPreset(htmlOrArguments.preset);

    return {
        markdown: convert(
            html,
            readRenderOptions(htmlOrArguments, preset),
            preset,
        ),
    };
}

function convert(
    html: string,
    options: RenderOptionsType,
    preset: ToMarkdownPresetType,
): string {
    const nodes = parseHTMLFragment(html).children;

    return renderDocument(
        preset === "llm"
            ? applyLLMPreset(nodes, options.droppedElementNames)
            : nodes,
        options,
    );
}

function readRenderOptions(
    toMarkdownArguments: ToMarkdownArgumentsType,
    preset: ToMarkdownPresetType,
): RenderOptionsType {
    return {
        baseURL: readBaseURL(toMarkdownArguments.baseURL),
        droppedElementNames: new Set([
            ...alwaysDroppedElementNames,
            ...(preset === "llm" ? llmDroppedElementNames : []),
            ...readDropElements(toMarkdownArguments.dropElements),
        ]),
    };
}

function readPreset(preset: unknown): ToMarkdownPresetType {
    if (preset === undefined || preset === "default" || preset === "llm") {
        return preset ?? "default";
    }

    const expected = 'either "default" or "llm"';
    throw new (typeof preset === "string" ? RangeError : TypeError)(
        formatExpectedError(functionName, "options.preset", expected, preset),
    );
}

function readBaseURL(baseURL: unknown): string | undefined {
    if (baseURL === undefined) {
        return undefined;
    }
    if (typeof baseURL !== "string") {
        throw new TypeError(
            formatExpectedError(
                functionName,
                "options.baseURL",
                "a string",
                baseURL,
            ),
        );
    }
    try {
        new URL(baseURL);
    } catch {
        throw new RangeError(
            formatExpectedError(
                functionName,
                "options.baseURL",
                "an absolute URL",
                baseURL,
            ),
        );
    }

    return baseURL;
}

function readDropElements(dropElements: unknown): string[] {
    if (dropElements === undefined) {
        return [];
    }
    if (!Array.isArray(dropElements)) {
        throw new TypeError(
            formatExpectedError(
                functionName,
                "options.dropElements",
                "an array of element names",
                dropElements,
            ),
        );
    }

    return dropElements.map((name: unknown, index) => {
        if (typeof name !== "string") {
            throw new TypeError(
                formatExpectedError(
                    functionName,
                    `options.dropElements[${index}]`,
                    "a string",
                    name,
                ),
            );
        }
        // The parser lowercases ASCII letters only, so this matches it.
        return name.replace(/[A-Z]/g, (letter) => letter.toLowerCase());
    });
}
