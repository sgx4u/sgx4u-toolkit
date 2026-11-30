import type { ProviderRulesType } from "../types/provider-rules.type.js";
import { createProviderRules } from "../utils/create-provider-rules.util.js";

/**
 * Anthropic strict tool use and JSON outputs.
 *
 * Checked 2026-11-30.
 * https://docs.claude.com/en/docs/build-with-claude/structured-outputs
 * https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools
 *
 * Tool names match `^[a-zA-Z0-9_-]{1,128}$`.
 *
 * A request may include 20 strict tools, 24 optional parameters, and 16
 * union-typed parameters. Those counts are warnings, not rewrites.
 *
 * `pattern` may not use backreferences, lookaround, or `\b` / `\B`. Large
 * `{n,m}` ranges are left in place: the page says they might 400, not that
 * they are rejected.
 */
const anthropicKeptKeywords = [
    "type",
    "enum",
    "const",
    "anyOf",
    "allOf",
    "description",
    "title",
    "default",
    "pattern",
    "format",
    "minItems",
    "properties",
    "required",
    "additionalProperties",
    "items",
    "$ref",
    "$defs",
    "definitions",
] as const;

const anthropicStringFormats = [
    "date-time",
    "time",
    "date",
    "duration",
    "email",
    "hostname",
    "uri",
    "ipv4",
    "ipv6",
    "uuid",
] as const;

/** Anthropic strict JSON Schema rules. */
export const anthropicRules: ProviderRulesType = createProviderRules({
    provider: "anthropic",
    keptKeywords: anthropicKeptKeywords,
    stringFormats: anthropicStringFormats,
    requireAdditionalPropertiesFalse: true,
    warnWhenRootIsNotObject: true,
    allowRecursiveReferences: false,
    maximumOptionalParameters: 24,
    maximumUnionParameters: 16,
    rewriteOneOfToAnyOf: true,
    rewriteNullable: true,
    restrictPattern: true,
    allowedMinItems: [0, 1],
    primitiveEnumOnly: true,
    primitiveConstOnly: true,
    rejectAnyOfBesideType: true,
    rejectConflictingAllOf: true,
});

/** Anthropic tool names: letters, digits, underscore, and dash, 1 to 128 characters. */
export const anthropicToolNamePattern: RegExp = /^[a-zA-Z0-9_-]{1,128}$/;

/** Whether `name` matches the Anthropic tool name pattern. */
export function isAnthropicToolName(name: unknown): name is string {
    return typeof name === "string" && anthropicToolNamePattern.test(name);
}

/** Strict tools allowed in one Anthropic request. */
export const anthropicMaximumStrictTools = 20;
