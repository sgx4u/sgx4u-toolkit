import { isPlainObject } from "@sgx4u/object";
import type { JsonSchemaObjectType } from "../types/json-schema-object.type.js";
import type { ProviderRulesType } from "../types/provider-rules.type.js";
import type { ToolSchemaWarningType } from "../types/tool-schema-warning.type.js";
import { createProviderRules } from "./create-provider-rules.util.js";

interface SchemaLimitCounts {
    depth: number;
    properties: number;
    enumValues: number;
    nameCharacters: number;
    optionalParameters: number;
    unionParameters: number;
    enumTooLong: boolean;
}

/**
 * Limit warnings for a schema that will be sent.
 *
 * Counts are taken on the transformed schema, which is what the provider
 * receives. Each warning uses action `"warned"` and does not change the
 * schema. A limit that the rule table leaves unset is not checked.
 */
export function measureSchemaLimits(
    document: JsonSchemaObjectType,
    rules: ProviderRulesType,
): ToolSchemaWarningType[] {
    const counts: SchemaLimitCounts = {
        depth: 0,
        properties: 0,
        enumValues: 0,
        nameCharacters: 0,
        optionalParameters: 0,
        unionParameters: 0,
        enumTooLong: false,
    };
    walkSchemaLimits(document, 1, counts, rules, new Set());

    const warnings: ToolSchemaWarningType[] = [];
    pushCountWarning(warnings, rules, counts);
    return warnings;
}

function walkSchemaLimits(
    value: unknown,
    depth: number,
    counts: SchemaLimitCounts,
    rules: ProviderRulesType,
    seen: Set<object>,
): void {
    if (!isPlainObject(value)) return;
    if (seen.has(value)) return;
    seen.add(value);

    if (depth > counts.depth) counts.depth = depth;

    if (typeof value.const === "string") {
        counts.nameCharacters += value.const.length;
    }

    if (Array.isArray(value.enum)) {
        counts.enumValues += value.enum.length;
        let enumCharacters = 0;
        for (const item of value.enum) {
            if (typeof item === "string") {
                enumCharacters += item.length;
                counts.nameCharacters += item.length;
            }
        }
        const threshold = rules.enumCharacterValueThreshold;
        const maximumCharacters = rules.maximumEnumCharacters;
        if (
            threshold !== undefined &&
            maximumCharacters !== undefined &&
            value.enum.length > threshold &&
            enumCharacters > maximumCharacters
        ) {
            counts.enumTooLong = true;
        }
    }

    if (isPlainObject(value.properties)) {
        const required = new Set(stringItems(value.required));
        for (const key of Object.keys(value.properties)) {
            counts.properties += 1;
            counts.nameCharacters += key.length;
            if (!required.has(key)) counts.optionalParameters += 1;
            const propertySchema = value.properties[key];
            if (isUnionParameter(propertySchema)) counts.unionParameters += 1;
            walkSchemaLimits(propertySchema, depth + 1, counts, rules, seen);
        }
    }

    walkNamedSchemas(value.$defs, depth, counts, rules, seen);
    walkNamedSchemas(value.definitions, depth, counts, rules, seen);
    walkSchemaLimits(value.items, depth + 1, counts, rules, seen);
    walkSchemaArray(value.prefixItems, depth, counts, rules, seen);
    walkSchemaArray(value.anyOf, depth, counts, rules, seen);
    walkSchemaArray(value.allOf, depth, counts, rules, seen);
    walkSchemaArray(value.oneOf, depth, counts, rules, seen);
    if (isPlainObject(value.additionalProperties)) {
        walkSchemaLimits(
            value.additionalProperties,
            depth + 1,
            counts,
            rules,
            seen,
        );
    }
    if (isPlainObject(value.patternProperties)) {
        for (const key of Object.keys(value.patternProperties)) {
            counts.nameCharacters += key.length;
            walkSchemaLimits(
                value.patternProperties[key],
                depth + 1,
                counts,
                rules,
                seen,
            );
        }
    }
}

function walkNamedSchemas(
    value: unknown,
    depth: number,
    counts: SchemaLimitCounts,
    rules: ProviderRulesType,
    seen: Set<object>,
): void {
    if (!isPlainObject(value)) return;
    for (const key of Object.keys(value)) {
        counts.nameCharacters += key.length;
        walkSchemaLimits(value[key], depth + 1, counts, rules, seen);
    }
}

function walkSchemaArray(
    value: unknown,
    depth: number,
    counts: SchemaLimitCounts,
    rules: ProviderRulesType,
    seen: Set<object>,
): void {
    if (!Array.isArray(value)) return;
    for (const item of value) {
        walkSchemaLimits(item, depth + 1, counts, rules, seen);
    }
}

function pushCountWarning(
    warnings: ToolSchemaWarningType[],
    rules: ProviderRulesType,
    counts: SchemaLimitCounts,
): void {
    const provider = rules.provider;
    if (
        rules.maximumProperties !== undefined &&
        counts.properties > rules.maximumProperties
    ) {
        warnings.push(
            limitWarning(
                provider,
                "properties",
                `This schema has ${counts.properties} properties. OpenAI strict mode allows ${rules.maximumProperties}.`,
            ),
        );
    }
    if (rules.maximumDepth !== undefined && counts.depth > rules.maximumDepth) {
        const message =
            provider === "gemini"
                ? `This schema is nested ${counts.depth} levels. Gemini may reject it with 400 INVALID_ARGUMENT. Google does not publish a numeric depth limit; flatten the schema.`
                : `This schema is nested ${counts.depth} levels. OpenAI strict mode allows ${rules.maximumDepth}.`;
        warnings.push(limitWarning(provider, "nesting", message));
    }
    if (
        rules.maximumEnumValues !== undefined &&
        counts.enumValues > rules.maximumEnumValues
    ) {
        warnings.push(
            limitWarning(
                provider,
                "enum",
                `This schema has ${counts.enumValues} enum values. OpenAI strict mode allows ${rules.maximumEnumValues}.`,
            ),
        );
    }
    if (counts.enumTooLong && rules.maximumEnumCharacters !== undefined) {
        warnings.push(
            limitWarning(
                provider,
                "enum",
                `One enum has more than ${rules.enumCharacterValueThreshold} values and more than ${rules.maximumEnumCharacters} characters. OpenAI strict mode allows ${rules.maximumEnumCharacters} characters for an enum that large.`,
            ),
        );
    }
    if (
        rules.maximumNameAndEnumCharacters !== undefined &&
        counts.nameCharacters > rules.maximumNameAndEnumCharacters
    ) {
        warnings.push(
            limitWarning(
                provider,
                "const",
                `Property names, definition names, enum values, and const values use ${counts.nameCharacters} characters. OpenAI strict mode allows ${rules.maximumNameAndEnumCharacters}.`,
            ),
        );
    }
    if (
        rules.maximumOptionalParameters !== undefined &&
        counts.optionalParameters > rules.maximumOptionalParameters
    ) {
        warnings.push(
            limitWarning(
                provider,
                "required",
                `This schema has ${counts.optionalParameters} optional parameters. Anthropic strict mode allows ${rules.maximumOptionalParameters} in one request.`,
            ),
        );
    }
    if (
        rules.maximumUnionParameters !== undefined &&
        counts.unionParameters > rules.maximumUnionParameters
    ) {
        warnings.push(
            limitWarning(
                provider,
                "anyOf",
                `This schema has ${counts.unionParameters} union-typed parameters. Anthropic strict mode allows ${rules.maximumUnionParameters} in one request.`,
            ),
        );
    }
}

const parameterCountRules = createProviderRules({ provider: "anthropic" });

/** Optional properties and union-typed properties in `document`. */
export function countSchemaParameters(document: JsonSchemaObjectType): {
    optionalParameters: number;
    unionParameters: number;
} {
    const counts: SchemaLimitCounts = {
        depth: 0,
        properties: 0,
        enumValues: 0,
        nameCharacters: 0,
        optionalParameters: 0,
        unionParameters: 0,
        enumTooLong: false,
    };
    walkSchemaLimits(document, 1, counts, parameterCountRules, new Set());
    return {
        optionalParameters: counts.optionalParameters,
        unionParameters: counts.unionParameters,
    };
}

function limitWarning(
    provider: ProviderRulesType["provider"],
    keyword: string,
    message: string,
): ToolSchemaWarningType {
    return {
        path: "",
        keyword,
        provider,
        action: "warned",
        message,
    };
}

function stringItems(value: unknown): string[] {
    if (!Array.isArray(value)) return [];
    const names: string[] = [];
    for (const item of value) {
        if (typeof item === "string") names.push(item);
    }
    return names;
}

function isUnionParameter(value: unknown): boolean {
    if (!isPlainObject(value)) return false;
    if (Array.isArray(value.anyOf)) return true;
    return Array.isArray(value.type);
}
