import { geminiRules } from "../data/gemini-rules.data.js";
import type { ToolSchemaResultType } from "../to-tool-schema/to-tool-schema.type.js";
import { convertToolSchema } from "../utils/convert-tool-schema.util.js";
import { readToolSchemaSettings } from "../utils/read-tool-schema-settings.util.js";
import type { ToGeminiToolSchemaOptionsType } from "./to-gemini-tool-schema.type.js";

/**
 * Turns a schema into Gemini JSON Schema and lists every lossy change.
 *
 * The result is for `parametersJsonSchema` or `responseJsonSchema`, not the
 * legacy OpenAPI `parameters` object. Keywords Gemini strips silently are
 * removed here and reported. The input is not mutated.
 *
 * @returns `undefined` when `schema` is not a Standard JSON Schema or a plain JSON Schema object.
 * @throws {TypeError} When `options` is not an object, `schema` is missing, or an option has the wrong type.
 * @example
 * toGeminiToolSchema({
 *   schema: { type: "object", properties: { city: { type: "string", minLength: 1 } } },
 * });
 */
export function toGeminiToolSchema(
    options: ToGeminiToolSchemaOptionsType,
): ToolSchemaResultType | undefined {
    const settings = readToolSchemaSettings(
        options,
        "toGeminiToolSchema",
        "gemini",
    );
    return convertToolSchema(settings, geminiRules);
}
