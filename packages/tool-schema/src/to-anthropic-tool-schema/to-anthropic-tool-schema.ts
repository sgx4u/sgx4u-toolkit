import { anthropicRules } from "../data/anthropic-rules.data.js";
import type { ToolSchemaResultType } from "../to-tool-schema/to-tool-schema.type.js";
import { convertToolSchema } from "../utils/convert-tool-schema.util.js";
import { readToolSchemaSettings } from "../utils/read-tool-schema-settings.util.js";
import type { ToAnthropicToolSchemaOptionsType } from "./to-anthropic-tool-schema.type.js";

/**
 * Turns a schema into an Anthropic strict JSON Schema and lists every lossy change.
 *
 * `oneOf` is rewritten to `anyOf`. Numeric bounds, string lengths, and
 * unsupported array limits are removed. A recursive `$ref` is removed, and
 * `"error"` then withholds the schema. The input is not mutated.
 *
 * @returns `undefined` when `schema` is not a Standard JSON Schema or a plain JSON Schema object.
 * @throws {TypeError} When `options` is not an object, `schema` is missing, or an option has the wrong type.
 * @example
 * toAnthropicToolSchema({
 *   schema: { type: "object", properties: { city: { type: "string", minLength: 1 } } },
 * });
 */
export function toAnthropicToolSchema(
    options: ToAnthropicToolSchemaOptionsType,
): ToolSchemaResultType | undefined {
    const settings = readToolSchemaSettings(
        options,
        "toAnthropicToolSchema",
        "anthropic",
    );
    return convertToolSchema(settings, anthropicRules);
}
