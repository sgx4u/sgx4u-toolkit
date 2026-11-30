import { toAnthropicToolSchema } from "../to-anthropic-tool-schema/to-anthropic-tool-schema.js";
import type { ToolSchemaWarningType } from "../types/tool-schema-warning.type.js";
import { readToolSchemaSettings } from "../utils/read-tool-schema-settings.util.js";
import type { CheckAnthropicToolSchemaOptionsType } from "./check-anthropic-tool-schema.type.js";

/**
 * Lists the warnings `toAnthropicToolSchema` would produce for the same schema.
 *
 * The converted schema is discarded. Request-wide tool limits are on
 * `checkToolSchema`, which can take several schemas.
 *
 * @returns `undefined` when `schema` is not a Standard JSON Schema or a plain JSON Schema object.
 * @throws {TypeError} When `options` is not an object, or an option has the wrong type.
 * @example
 * checkAnthropicToolSchema({
 *   schema: { type: "object", properties: { city: { type: "string", minLength: 1 } } },
 * });
 */
export function checkAnthropicToolSchema(
    options: CheckAnthropicToolSchemaOptionsType,
): ToolSchemaWarningType[] | undefined {
    const settings = readToolSchemaSettings(
        options,
        "checkAnthropicToolSchema",
        "anthropic",
    );
    const converted = toAnthropicToolSchema({
        schema: settings.schema,
        lossy: settings.lossy,
        io: settings.io,
    });
    if (converted === undefined) return undefined;
    return converted.warnings;
}
