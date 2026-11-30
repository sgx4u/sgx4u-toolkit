import { isAnthropicToolName } from "../data/anthropic-rules.data.js";
import { toAnthropicToolSchema } from "../to-anthropic-tool-schema/to-anthropic-tool-schema.js";
import type { ToToolResultType } from "../to-tool/to-tool.type.js";
import {
    buildToolDefinition,
    toolResultFromSchema,
} from "../utils/build-tool-definition.util.js";
import {
    asOptionsRecord,
    readToolDescription,
} from "../utils/read-tool-description.util.js";
import { readToolSchemaSettings } from "../utils/read-tool-schema-settings.util.js";
import type { ToAnthropicToolOptionsType } from "./to-anthropic-tool.type.js";

/**
 * Builds an Anthropic strict tool from a name and a schema.
 *
 * The object is `{ name, description, input_schema, strict: true }`. An
 * invalid name returns `undefined`. Names are 1 to 128 characters of
 * letters, digits, underscores, and dashes.
 *
 * @returns `undefined` when `name` does not match that pattern, or when `schema` is not a schema.
 * @throws {TypeError} When `options` is not an object, or `description` has the wrong type.
 * @example
 * toAnthropicTool({
 *   name: "get_weather",
 *   schema: { type: "object", properties: { city: { type: "string" } } },
 * });
 */
export function toAnthropicTool(
    options: ToAnthropicToolOptionsType,
): ToToolResultType | undefined {
    const settings = readToolSchemaSettings(
        options,
        "toAnthropicTool",
        "anthropic",
    );
    const description = readToolDescription(
        asOptionsRecord(options, "toAnthropicTool"),
        "toAnthropicTool",
    );
    if (!isAnthropicToolName(options.name)) return undefined;
    const name = options.name;

    return toolResultFromSchema(
        toAnthropicToolSchema({
            schema: settings.schema,
            lossy: settings.lossy,
            io: settings.io,
        }),
        (schema) =>
            buildToolDefinition({
                provider: "anthropic",
                name,
                description,
                schema,
                io: settings.io,
                format: undefined,
            }),
    );
}
