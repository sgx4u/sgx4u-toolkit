import type { ProviderRulesType } from "../types/provider-rules.type.js";
import { createProviderRules } from "../utils/create-provider-rules.util.js";

/**
 * Gemini structured output and function-calling JSON Schema.
 *
 * Checked 2026-11-30.
 * Rechecked 2026-12-03 against the structured-output guide, the
 *   function-calling guide, and the API reference: the supported keywords,
 *   the unenforced length, count, and uniqueness keywords, and the
 *   function-name rule are unchanged.
 * https://ai.google.dev/gemini-api/docs/structured-output
 * https://ai.google.dev/api/generate-content
 * https://googleapis.github.io/js-genai/release_docs/interfaces/types.FunctionDeclaration.html
 *
 * Tools use `parametersJsonSchema`, which is mutually exclusive with the
 * legacy OpenAPI `parameters` field. Structured output uses the schema
 * itself (`responseJsonSchema` on the generation config). `anyOf` is kept
 * because the structured-output page demonstrates it. `$ref` and `$defs`
 * are kept because that page tells callers how to use them for recursion.
 *
 * `pattern` is neither in the supported keyword list nor in the silently
 * stripped list, so it is dropped.
 *
 * Google does not publish a numeric nesting limit. Depth above 10 warns
 * and names `400 INVALID_ARGUMENT`, and the schema is not rewritten for
 * depth. The page says very deep or branchy schemas are rejected and
 * should be flattened.
 *
 * Function names must start with a letter or underscore, then letters,
 * digits, underscores, dots, colons, or dashes, and must be at most 128
 * characters.
 */
const geminiKeptKeywords = [
    "type",
    "title",
    "description",
    "properties",
    "required",
    "additionalProperties",
    "enum",
    "format",
    "minimum",
    "maximum",
    "items",
    "prefixItems",
    "minItems",
    "maxItems",
    "anyOf",
    "$ref",
    "$defs",
] as const;

/** Gemini JSON Schema rules for `parametersJsonSchema` and `responseJsonSchema`. */
export const geminiRules: ProviderRulesType = createProviderRules({
    provider: "gemini",
    keptKeywords: geminiKeptKeywords,
    warnWhenRootIsNotObject: true,
    allowRecursiveReferences: true,
    warnOnRecursiveReferences: true,
    maximumDepth: 10,
    rewriteOneOfToAnyOf: true,
    rewriteNullable: true,
    rewriteConstToEnum: true,
    moveDefinitionsToDefs: true,
});

/**
 * Gemini function names.
 *
 * A letter or underscore, then letters, digits, underscore, dot, colon, or
 * dash, at most 128 characters.
 */
export const geminiToolNamePattern: RegExp =
    /^[A-Za-z_][A-Za-z0-9_.:-]{0,127}$/;

/** Whether `name` matches the Gemini function name pattern. */
export function isGeminiToolName(name: unknown): name is string {
    return typeof name === "string" && geminiToolNamePattern.test(name);
}
