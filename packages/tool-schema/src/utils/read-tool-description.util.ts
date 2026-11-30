import { isPlainObject } from "@sgx4u/object";
import type { OpenAIToolFormatType } from "../to-tool/to-tool.type.js";
import type { ToolSchemaProviderType } from "../types/tool-schema-provider.type.js";
import { describeReceived, formatExpectedError } from "@sgx4u/internal";

/**
 * Tool description, when the caller provided a string.
 *
 * A missing field is omitted. A present non-string throws, because that is
 * a programming mistake rather than an invalid schema.
 */
export function readToolDescription(
    options: Record<string, unknown>,
    functionName: string,
): string | undefined {
    if (
        !Object.hasOwn(options, "description") ||
        options.description === undefined
    ) {
        return undefined;
    }
    if (typeof options.description !== "string") {
        throw new TypeError(
            formatExpectedError(
                functionName,
                "options.description",
                "a string",
                options.description,
            ),
        );
    }
    return options.description;
}

/**
 * OpenAI wire shape.
 *
 * Omitted means `"responses"` for OpenAI and no format for other providers.
 * A format on a non-OpenAI provider throws.
 */
export function readOpenAIToolFormat(
    provider: ToolSchemaProviderType,
    options: Record<string, unknown>,
    functionName: string,
): OpenAIToolFormatType | undefined {
    const format = options.format;
    if (!Object.hasOwn(options, "format") || format === undefined) {
        return provider === "openai" ? "responses" : undefined;
    }
    if (provider !== "openai") {
        throw new TypeError(
            `${functionName}: expected "options.format" to be omitted when "options.provider" is not "openai", but received ${describeReceived(format)}.`,
        );
    }
    if (format !== "responses" && format !== "chat-completions") {
        throw new TypeError(
            formatExpectedError(
                functionName,
                "options.format",
                '"responses" or "chat-completions"',
                format,
            ),
        );
    }
    return format;
}

/** Narrows `options` after the schema settings reader has accepted it. */
export function asOptionsRecord(
    options: unknown,
    functionName: string,
): Record<string, unknown> {
    if (!isPlainObject(options)) {
        throw new TypeError(
            formatExpectedError(functionName, "options", "an object", options),
        );
    }
    return options;
}
