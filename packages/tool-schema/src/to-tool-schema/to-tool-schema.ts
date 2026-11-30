import { anthropicRules } from "../data/anthropic-rules.data.js";
import { geminiRules } from "../data/gemini-rules.data.js";
import { mcpRules } from "../data/mcp-rules.data.js";
import { resolveOpenAIRules } from "../data/openai-rules.data.js";
import type { ProviderRulesType } from "../types/provider-rules.type.js";
import { convertToolSchema } from "../utils/convert-tool-schema.util.js";
import { readToolSchemaSettings } from "../utils/read-tool-schema-settings.util.js";
import type {
    ToolSchemaResultType,
    ToToolSchemaOptionsType,
} from "./to-tool-schema.type.js";

/**
 * Turns a schema into a provider-correct JSON Schema and lists every lossy change.
 *
 * `schema` may be a Standard JSON Schema object or a plain JSON Schema
 * object. The input is not mutated. A value that is neither returns
 * `undefined`. `"error"` returns `{ jsonSchema: undefined, warnings }`
 * instead of throwing when a keyword would be lost.
 *
 * @returns `undefined` when `schema` is not a Standard JSON Schema or a plain JSON Schema object.
 * @throws {TypeError} When `options` is not an object, `schema` is missing, or `provider`, `lossy`, `io`, or `fineTuned` has the wrong type.
 * @example
 * toToolSchema({
 *   schema: { type: "object", properties: { name: { type: "string" } } },
 *   provider: "openai",
 * });
 */
export function toToolSchema(
    options: ToToolSchemaOptionsType,
): ToolSchemaResultType | undefined {
    const settings = readToolSchemaSettings(options, "toToolSchema");
    return convertToolSchema(settings, rulesForSettings(settings));
}

function rulesForSettings(settings: {
    provider: ToToolSchemaOptionsType["provider"];
    fineTuned: boolean;
}): ProviderRulesType {
    if (settings.provider === "openai") {
        return resolveOpenAIRules(settings.fineTuned);
    }
    if (settings.provider === "anthropic") return anthropicRules;
    if (settings.provider === "gemini") return geminiRules;
    return mcpRules;
}
