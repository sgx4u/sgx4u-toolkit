import { mcpRules } from "../data/mcp-rules.data.js";
import type { ToolSchemaResultType } from "../to-tool-schema/to-tool-schema.type.js";
import { convertToolSchema } from "../utils/convert-tool-schema.util.js";
import { readToolSchemaSettings } from "../utils/read-tool-schema-settings.util.js";
import type { ToMCPToolSchemaOptionsType } from "./to-mcp-tool-schema.type.js";

/**
 * Copies a schema for an MCP tool and reports a root that is not an object.
 *
 * MCP `inputSchema` and `outputSchema` are JSON Schema objects. A root whose
 * `type` is not `"object"` is copied unchanged and reported. The input is
 * not mutated.
 *
 * @returns `undefined` when `schema` is not a Standard JSON Schema or a plain JSON Schema object.
 * @throws {TypeError} When `options` is not an object, `schema` is missing, or an option has the wrong type.
 * @example
 * toMCPToolSchema({
 *   schema: { type: "object", properties: { city: { type: "string" } } },
 * });
 */
export function toMCPToolSchema(
    options: ToMCPToolSchemaOptionsType,
): ToolSchemaResultType | undefined {
    const settings = readToolSchemaSettings(options, "toMCPToolSchema", "mcp");
    return convertToolSchema(settings, mcpRules);
}
