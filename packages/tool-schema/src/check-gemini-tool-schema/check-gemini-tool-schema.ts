import { toGeminiToolSchema } from "../to-gemini-tool-schema/to-gemini-tool-schema.js";
import type { ToolSchemaWarningType } from "../types/tool-schema-warning.type.js";
import { readToolSchemaSettings } from "../utils/read-tool-schema-settings.util.js";
import type { CheckGeminiToolSchemaOptionsType } from "./check-gemini-tool-schema.type.js";

/**
 * Lists the warnings `toGeminiToolSchema` would produce for the same schema.
 *
 * The converted schema is discarded.
 *
 * @returns `undefined` when `schema` is not a Standard JSON Schema or a plain JSON Schema object.
 * @throws {TypeError} When `options` is not an object, or an option has the wrong type.
 * @example
 * checkGeminiToolSchema({
 *   schema: { type: "object", properties: { city: { type: "string", minLength: 1 } } },
 * });
 */
export function checkGeminiToolSchema(
    options: CheckGeminiToolSchemaOptionsType,
): ToolSchemaWarningType[] | undefined {
    const settings = readToolSchemaSettings(
        options,
        "checkGeminiToolSchema",
        "gemini",
    );
    const converted = toGeminiToolSchema({
        schema: settings.schema,
        lossy: settings.lossy,
        io: settings.io,
    });
    if (converted === undefined) return undefined;
    return converted.warnings;
}
