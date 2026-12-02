import { formatExpectedError } from "@sgx4u/internal";

import { convertWithDefaults } from "../to-markdown/to-markdown.js";
import { readSettings } from "../to-markdown/read-settings.js";
import type {
    ToMarkdownArgumentsType,
    ToMarkdownResultType,
} from "../to-markdown/to-markdown.type.js";
import type {
    MarkdownConverterConfigType,
    MarkdownConverterType,
} from "./create-markdown-converter.type.js";

/**
 * Returns `toMarkdown` with `config` bound in as the defaults.
 *
 * A defined field on a later call replaces the stored default for that
 * call. An omitted field, or one set to `undefined`, keeps it. Validation
 * runs now: a bad option throws before the converter is returned. Two
 * converters share nothing, and the package function keeps its own
 * defaults.
 *
 * @throws {TypeError} When `config` is not an object, or `preset`, `baseURL`, `dropElements`, `countTokens`, or `truncationMarker` has the wrong type.
 * @throws {RangeError} When `baseURL` is not an absolute URL, `preset` is not `"default"` or `"llm"`, or `maxTokens` or `minimumCodeLines` is not a positive integer.
 * @example
 * createMarkdownConverter({ preset: "llm" }).toMarkdown(
 *     "<nav>Menu</nav><p>Hi</p>",
 * );
 * // "Hi"
 */
export function createMarkdownConverter(
    config?: MarkdownConverterConfigType,
): MarkdownConverterType {
    if (
        config !== undefined &&
        (typeof config !== "object" || config === null || Array.isArray(config))
    ) {
        throw new TypeError(
            formatExpectedError(
                "createMarkdownConverter",
                "config",
                "an object",
                config,
            ),
        );
    }
    const stored = readSettings(
        config ?? {},
        "createMarkdownConverter",
        "config",
    );

    function boundToMarkdown(html: string): string;
    function boundToMarkdown(
        toMarkdownArguments: ToMarkdownArgumentsType,
    ): ToMarkdownResultType;
    function boundToMarkdown(
        htmlOrArguments: string | ToMarkdownArgumentsType,
    ): string | ToMarkdownResultType {
        return convertWithDefaults(stored, htmlOrArguments);
    }

    return { toMarkdown: boundToMarkdown };
}
