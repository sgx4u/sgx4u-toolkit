import { toOpenAIToolSchema } from "../to-openai-tool-schema/to-openai-tool-schema.js";
import type { ToolSchemaWarningType } from "../types/tool-schema-warning.type.js";
import { readToolSchemaSettings } from "../utils/read-tool-schema-settings.util.js";
import type { CheckOpenAIToolSchemaOptionsType } from "./check-openai-tool-schema.type.js";

/**
 * Lists the warnings `toOpenAIToolSchema` would produce for the same schema.
 *
 * The converted schema is discarded.
 *
 * @returns `undefined` when `schema` is not a Standard JSON Schema or a plain JSON Schema object.
 * @throws {TypeError} When `options` is not an object, or an option has the wrong type.
 * @example
 * checkOpenAIToolSchema({
 *   schema: { type: "object", properties: { city: { type: "string" } }, allOf: [] },
 * });
 */
export function checkOpenAIToolSchema(
    options: CheckOpenAIToolSchemaOptionsType,
): ToolSchemaWarningType[] | undefined {
    const settings = readToolSchemaSettings(
        options,
        "checkOpenAIToolSchema",
        "openai",
    );
    const converted = toOpenAIToolSchema({
        schema: settings.schema,
        lossy: settings.lossy,
        io: settings.io,
        fineTuned: settings.fineTuned,
    });
    if (converted === undefined) return undefined;
    return converted.warnings;
}
