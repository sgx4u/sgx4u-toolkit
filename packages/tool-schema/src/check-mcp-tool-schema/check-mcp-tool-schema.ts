import { toMCPToolSchema } from "../to-mcp-tool-schema/to-mcp-tool-schema.js";
import type { ToolSchemaWarningType } from "../types/tool-schema-warning.type.js";
import { readToolSchemaSettings } from "../utils/read-tool-schema-settings.util.js";
import type { CheckMCPToolSchemaOptionsType } from "./check-mcp-tool-schema.type.js";

/**
 * Lists the warnings `toMCPToolSchema` would produce for the same schema.
 *
 * The copied schema is discarded. The usual warning is a root whose `type`
 * is not `"object"`.
 *
 * @returns `undefined` when `schema` is not a Standard JSON Schema or a plain JSON Schema object.
 * @throws {TypeError} When `options` is not an object, or an option has the wrong type.
 * @example
 * checkMCPToolSchema({ schema: { type: "string" } });
 */
export function checkMCPToolSchema(
    options: CheckMCPToolSchemaOptionsType,
): ToolSchemaWarningType[] | undefined {
    const settings = readToolSchemaSettings(
        options,
        "checkMCPToolSchema",
        "mcp",
    );
    const converted = toMCPToolSchema({
        schema: settings.schema,
        io: settings.io,
    });
    if (converted === undefined) return undefined;
    return converted.warnings;
}
