import { isOpenAIToolName } from "../data/openai-rules.data.js";
import { toOpenAIToolSchema } from "../to-openai-tool-schema/to-openai-tool-schema.js";
import type { ToToolResultType } from "../to-tool/to-tool.type.js";
import {
    buildToolDefinition,
    toolResultFromSchema,
} from "../utils/build-tool-definition.util.js";
import {
    asOptionsRecord,
    readOpenAIToolFormat,
    readToolDescription,
} from "../utils/read-tool-description.util.js";
import { readToolSchemaSettings } from "../utils/read-tool-schema-settings.util.js";
import type { ToOpenAIToolOptionsType } from "./to-openai-tool.type.js";

/**
 * Builds an OpenAI function tool from a name and a schema.
 *
 * The default shape is the Responses API flat tool. `format: "chat-completions"`
 * nests the same fields under `function`, matching the Chat Completions API.
 * `strict` is always `true`. An invalid name returns `undefined`.
 *
 * @returns `undefined` when `name` is not 1 to 64 characters of letters, digits, underscores, and dashes, or when `schema` is not a schema.
 * @throws {TypeError} When `options` is not an object, or `description` or `format` has the wrong type.
 * @example
 * toOpenAITool({
 *   name: "get_weather",
 *   schema: { type: "object", properties: { city: { type: "string" } } },
 * });
 */
export function toOpenAITool(
    options: ToOpenAIToolOptionsType,
): ToToolResultType | undefined {
    const settings = readToolSchemaSettings(options, "toOpenAITool", "openai");
    const record = asOptionsRecord(options, "toOpenAITool");
    const description = readToolDescription(record, "toOpenAITool");
    const format = readOpenAIToolFormat("openai", record, "toOpenAITool");
    if (!isOpenAIToolName(options.name)) return undefined;
    const name = options.name;

    return toolResultFromSchema(
        toOpenAIToolSchema({
            schema: settings.schema,
            lossy: settings.lossy,
            io: settings.io,
            fineTuned: settings.fineTuned,
        }),
        (schema) =>
            buildToolDefinition({
                provider: "openai",
                name,
                description,
                schema,
                io: settings.io,
                format,
            }),
    );
}
