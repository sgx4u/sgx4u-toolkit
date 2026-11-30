import { resolveOpenAIRules } from "../data/openai-rules.data.js";
import type { ToolSchemaResultType } from "../to-tool-schema/to-tool-schema.type.js";
import { convertToolSchema } from "../utils/convert-tool-schema.util.js";
import { readToolSchemaSettings } from "../utils/read-tool-schema-settings.util.js";
import type { ToOpenAIToolSchemaOptionsType } from "./to-openai-tool-schema.type.js";

/**
 * Turns a schema into an OpenAI strict JSON Schema and lists every lossy change.
 *
 * Same conversion as `toToolSchema` with `provider: "openai"`. `fineTuned`
 * drops the extra keywords fine-tuned models reject. The input is not mutated.
 *
 * @returns `undefined` when `schema` is not a Standard JSON Schema or a plain JSON Schema object.
 * @throws {TypeError} When `options` is not an object, `schema` is missing, or an option has the wrong type.
 * @example
 * toOpenAIToolSchema({
 *   schema: { type: "object", properties: { city: { type: "string" } } },
 * });
 */
export function toOpenAIToolSchema(
    options: ToOpenAIToolSchemaOptionsType,
): ToolSchemaResultType | undefined {
    const settings = readToolSchemaSettings(
        options,
        "toOpenAIToolSchema",
        "openai",
    );
    return convertToolSchema(settings, resolveOpenAIRules(settings.fineTuned));
}
