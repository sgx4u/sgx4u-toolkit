import { isGeminiToolName } from "../data/gemini-rules.data.js";
import { toGeminiToolSchema } from "../to-gemini-tool-schema/to-gemini-tool-schema.js";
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
import type { ToGeminiToolOptionsType } from "./to-gemini-tool.type.js";

/**
 * Builds a Gemini function declaration from a name and a schema.
 *
 * The object uses `parametersJsonSchema`. The legacy OpenAPI `parameters`
 * field is not emitted. A name must start with a letter or underscore and
 * then use letters, digits, underscores, dots, colons, or dashes, with at
 * most 128 characters. An invalid name returns `undefined`.
 *
 * @returns `undefined` when `name` does not match that pattern, or when `schema` is not a schema.
 * @throws {TypeError} When `options` is not an object, or `description` has the wrong type.
 * @example
 * toGeminiTool({
 *   name: "get_weather",
 *   schema: { type: "object", properties: { city: { type: "string" } } },
 * });
 */
export function toGeminiTool(
    options: ToGeminiToolOptionsType,
): ToToolResultType | undefined {
    const settings = readToolSchemaSettings(options, "toGeminiTool", "gemini");
    const description = readToolDescription(
        asOptionsRecord(options, "toGeminiTool"),
        "toGeminiTool",
    );
    if (!isGeminiToolName(options.name)) return undefined;
    const name = options.name;

    return toolResultFromSchema(
        toGeminiToolSchema({
            schema: settings.schema,
            lossy: settings.lossy,
            io: settings.io,
        }),
        (schema) =>
            buildToolDefinition({
                provider: "gemini",
                name,
                description,
                schema,
                io: settings.io,
                format: undefined,
            }),
    );
}
