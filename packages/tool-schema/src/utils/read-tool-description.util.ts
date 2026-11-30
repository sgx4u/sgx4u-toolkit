import { isPlainObject } from "@sgx4u/object";
import type { OpenAIToolFormatType } from "../to-tool/to-tool.type.js";
import type { ToolSchemaProviderType } from "../types/tool-schema-provider.type.js";
import { describeReceivedValue } from "./describe-received-value.util.js";

/**
 * Tool description, when the caller provided a string.
 *
 * A missing field is omitted. A present non-string throws, because that is
 * a programming mistake rather than an invalid schema.
 */
export function readToolDescription(
    options: Record<string, unknown>,
): string | undefined {
    if (
        !Object.hasOwn(options, "description") ||
        options.description === undefined
    ) {
        return undefined;
    }
    if (typeof options.description !== "string") {
        throw new TypeError(
            `description must be a string. Received ${describeReceivedValue(options.description)}.`,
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
): OpenAIToolFormatType | undefined {
    const format = options.format;
    if (!Object.hasOwn(options, "format") || format === undefined) {
        return provider === "openai" ? "responses" : undefined;
    }
    if (provider !== "openai") {
        throw new TypeError(
            `format is only valid for provider "openai". Received ${describeReceivedValue(format)}.`,
        );
    }
    if (format !== "responses" && format !== "chat-completions") {
        throw new TypeError(
            `format must be "responses" or "chat-completions". Received ${describeReceivedValue(format)}.`,
        );
    }
    return format;
}

/** Narrows `options` after the schema settings reader has accepted it. */
export function asOptionsRecord(options: unknown): Record<string, unknown> {
    if (!isPlainObject(options)) {
        throw new TypeError(
            `options must be an object. Received ${describeReceivedValue(options)}.`,
        );
    }
    return options;
}
