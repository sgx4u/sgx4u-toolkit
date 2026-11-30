import { isMCPToolName } from "../data/mcp-rules.data.js";
import { toMCPToolSchema } from "../to-mcp-tool-schema/to-mcp-tool-schema.js";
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
import type { ToMCPToolOptionsType } from "./to-mcp-tool.type.js";

/**
 * Builds an MCP tool from a name and a schema.
 *
 * `io: "input"` emits `inputSchema`. `io: "output"` emits `outputSchema`.
 * A name should be 1 to 128 characters of letters, digits, underscores,
 * hyphens, or dots. An invalid name returns `undefined`.
 *
 * @returns `undefined` when `name` does not match that pattern, or when `schema` is not a schema.
 * @throws {TypeError} When `options` is not an object, or `description` has the wrong type.
 * @example
 * toMCPTool({
 *   name: "get_weather",
 *   schema: { type: "object", properties: { city: { type: "string" } } },
 * });
 */
export function toMCPTool(
    options: ToMCPToolOptionsType,
): ToToolResultType | undefined {
    const settings = readToolSchemaSettings(options, "toMCPTool", "mcp");
    const description = readToolDescription(
        asOptionsRecord(options, "toMCPTool"),
        "toMCPTool",
    );
    if (!isMCPToolName(options.name)) return undefined;
    const name = options.name;

    return toolResultFromSchema(
        toMCPToolSchema({
            schema: settings.schema,
            io: settings.io,
        }),
        (schema) =>
            buildToolDefinition({
                provider: "mcp",
                name,
                description,
                schema,
                io: settings.io,
                format: undefined,
            }),
    );
}
