import { isAnthropicToolName } from "../data/anthropic-rules.data.js";
import { isGeminiToolName } from "../data/gemini-rules.data.js";
import { isMCPToolName } from "../data/mcp-rules.data.js";
import { isOpenAIToolName } from "../data/openai-rules.data.js";
import { toToolSchema } from "../to-tool-schema/to-tool-schema.js";
import type { ToolSchemaProviderType } from "../types/tool-schema-provider.type.js";
import { buildToolDefinition } from "../utils/build-tool-definition.util.js";
import {
    asOptionsRecord,
    readOpenAIToolFormat,
    readToolDescription,
} from "../utils/read-tool-description.util.js";
import { readToolSchemaSettings } from "../utils/read-tool-schema-settings.util.js";
import type { ToToolOptionsType, ToToolResultType } from "./to-tool.type.js";

/**
 * Builds one provider tool definition from a name and a schema.
 *
 * The schema is converted with the same rules as `toToolSchema`. OpenAI
 * defaults to the Responses API flat tool. `format: "chat-completions"`
 * nests `name`, `description`, `parameters`, and `strict` under `function`,
 * which is the Chat Completions tools shape. An invalid name returns
 * `undefined`. A withheld schema returns `{ tool: undefined, warnings }`.
 *
 * @returns `undefined` when `name` does not match the provider pattern, or when `schema` is not a schema.
 * @throws {TypeError} When `options` is not an object, a required field is missing, or `description` or `format` has the wrong type.
 * @example
 * toTool({
 *   name: "get_weather",
 *   schema: { type: "object", properties: { city: { type: "string" } } },
 *   provider: "openai",
 * });
 */
export function toTool(
    options: ToToolOptionsType,
): ToToolResultType | undefined {
    const settings = readToolSchemaSettings(options, "toTool");
    const record = asOptionsRecord(options, "toTool");
    const description = readToolDescription(record, "toTool");
    const format = readOpenAIToolFormat(settings.provider, record, "toTool");
    if (!toolNameMatchesProvider(settings.provider, options.name))
        return undefined;

    const converted = toToolSchema({
        schema: settings.schema,
        provider: settings.provider,
        io: settings.io,
        lossy: settings.lossy,
        fineTuned: settings.fineTuned,
    });
    if (converted === undefined) return undefined;
    if (converted.jsonSchema === undefined) {
        return { tool: undefined, warnings: converted.warnings };
    }

    return {
        tool: buildToolDefinition({
            provider: settings.provider,
            name: options.name,
            description,
            schema: converted.jsonSchema,
            io: settings.io,
            format,
        }),
        warnings: converted.warnings,
    };
}

function toolNameMatchesProvider(
    provider: ToolSchemaProviderType,
    name: unknown,
): name is string {
    if (provider === "openai") return isOpenAIToolName(name);
    if (provider === "anthropic") return isAnthropicToolName(name);
    if (provider === "gemini") return isGeminiToolName(name);
    return isMCPToolName(name);
}
