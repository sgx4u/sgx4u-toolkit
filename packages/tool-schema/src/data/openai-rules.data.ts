import type { ProviderRulesType } from "../types/provider-rules.type.js";
import { createProviderRules } from "../utils/create-provider-rules.util.js";

/**
 * OpenAI strict structured outputs and function calling.
 *
 * Checked 2026-11-30.
 * Rechecked 2026-12-03 against the structured-outputs and function-calling
 *   guides: the supported keywords, formats, limits, and the fine-tuned list
 *   are unchanged.
 * https://platform.openai.com/docs/guides/structured-outputs
 * https://developers.openai.com/api/docs/guides/structured-outputs
 * https://platform.openai.com/docs/guides/function-calling
 * https://developers.openai.com/api/docs/guides/function-calling
 *
 * The fine-tuned list on that page names `minimum`, `maximum`, and
 * `multipleOf`, and does not name `exclusiveMinimum` or `exclusiveMaximum`.
 * `fineTuned` drops the exclusive bounds as well, because they are numeric
 * bounds the same models do not accept.
 *
 * Function names: a-z, A-Z, 0-9, underscore, and dash, length 1 to 64.
 * https://developers.openai.com/api/reference/resources/chat/subresources/completions/methods/create
 */
const openAIKeptKeywords = [
    "type",
    "enum",
    "const",
    "anyOf",
    "description",
    "title",
    "pattern",
    "format",
    "multipleOf",
    "maximum",
    "exclusiveMaximum",
    "minimum",
    "exclusiveMinimum",
    "minItems",
    "maxItems",
    "minLength",
    "maxLength",
    "properties",
    "required",
    "additionalProperties",
    "items",
    "$ref",
    "$defs",
    "patternProperties",
] as const;

const openAIStringFormats = [
    "date-time",
    "time",
    "date",
    "duration",
    "email",
    "hostname",
    "ipv4",
    "ipv6",
    "uuid",
] as const;

/**
 * Keywords fine-tuned models reject in addition to the strict subset.
 *
 * `exclusiveMinimum` and `exclusiveMaximum` are included with the other
 * numeric bounds. The published fine-tuned list does not name them.
 */
const openAIFineTunedDroppedKeywords = [
    "minLength",
    "maxLength",
    "pattern",
    "format",
    "minimum",
    "maximum",
    "exclusiveMinimum",
    "exclusiveMaximum",
    "multipleOf",
    "patternProperties",
    "minItems",
    "maxItems",
] as const;

const openAIBaseRules = createProviderRules({
    provider: "openai",
    keptKeywords: openAIKeptKeywords,
    stringFormats: openAIStringFormats,
    closeObjects: true,
    requireObjectRoot: true,
    allowRecursiveReferences: true,
    maximumDepth: 10,
    maximumProperties: 5000,
    maximumEnumValues: 1000,
    maximumEnumCharacters: 15000,
    enumCharacterValueThreshold: 250,
    maximumNameAndEnumCharacters: 120000,
    rewriteOneOfToAnyOf: true,
    rewriteNullable: true,
    moveDefinitionsToDefs: true,
});

/** OpenAI strict rules, with the fine-tuned keyword cuts applied when asked. */
export function resolveOpenAIRules(fineTuned: boolean): ProviderRulesType {
    if (!fineTuned) return openAIBaseRules;

    const keptKeywords = new Set(openAIBaseRules.keptKeywords);
    for (const keyword of openAIFineTunedDroppedKeywords) {
        keptKeywords.delete(keyword);
    }

    return {
        ...openAIBaseRules,
        keptKeywords,
    };
}

/** OpenAI tool names: letters, digits, underscore, and dash, 1 to 64 characters. */
export const openAIToolNamePattern: RegExp = /^[a-zA-Z0-9_-]{1,64}$/;

/** Whether `name` matches the OpenAI function name pattern. */
export function isOpenAIToolName(name: unknown): name is string {
    return typeof name === "string" && openAIToolNamePattern.test(name);
}
