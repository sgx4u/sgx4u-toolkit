import { isPlainObject } from "@sgx4u/object";
import type { JsonSchemaObjectType } from "../types/json-schema-object.type.js";
import type { ProviderRulesType } from "../types/provider-rules.type.js";
import type { ToolSchemaWarningType } from "../types/tool-schema-warning.type.js";
import { cloneJsonValue, isNestedDeeperThan } from "./json-document.util.js";
import { measureSchemaLimits } from "./schema-limits.util.js";
import { readSchemaDocument } from "./read-schema-document.util.js";
import type { ToolSchemaSettingsType } from "./read-tool-schema-settings.util.js";
import {
    isObjectSchemaNode,
    transformSchemaDocument,
} from "./transform-schema.util.js";

/**
 * Deepest nesting of objects and arrays that is converted.
 *
 * The conversion recurses once per level, and a schema about 2000 levels
 * deep overflows the stack. No provider accepts anything near this depth:
 * the strictest published limit is 10 levels.
 */
const maximumNestingDepth = 500;

/** A converted schema, or `undefined` when `schema` is not a schema. */
export interface ConvertedToolSchemaType {
    jsonSchema: JsonSchemaObjectType | undefined;
    warnings: ToolSchemaWarningType[];
}

/**
 * Converts one schema with `rules`.
 *
 * Returns `undefined` when `schema` is neither a Standard JSON Schema nor a
 * plain JSON Schema object. A converter that throws for both draft targets
 * returns no schema and one warning. `"error"` withholds the schema when a
 * keyword would be dropped or a lossy rewrite would run. OpenAI also
 * withholds a root that is not an object or that uses `anyOf`.
 */
export function convertToolSchema(
    settings: ToolSchemaSettingsType,
    rules: ProviderRulesType,
): ConvertedToolSchemaType | undefined {
    const read = readSchemaDocument(settings.schema, settings.io);
    if (read.status === "not-schema") return undefined;
    if (read.status === "unreadable") {
        return {
            jsonSchema: undefined,
            warnings: [
                {
                    path: "",
                    keyword: "target",
                    provider: rules.provider,
                    action: "warned",
                    message: read.message,
                },
            ],
        };
    }

    if (isNestedDeeperThan(read.document, maximumNestingDepth)) {
        return {
            jsonSchema: undefined,
            warnings: [
                {
                    path: "",
                    keyword: "schema",
                    provider: rules.provider,
                    action: "warned",
                    message: `The schema nests objects or arrays more than ${maximumNestingDepth} levels deep, so it was not converted.`,
                },
            ],
        };
    }

    if (rules.passThrough) return passSchemaThrough(read.document, rules);

    const transformed = transformSchemaDocument(
        read.document,
        rules,
        settings.lossy,
    );
    const warnings = transformed.warnings.map((warning) => ({
        path: warning.path,
        keyword: warning.keyword,
        provider: rules.provider,
        action: warning.action,
        message: warning.message,
    }));

    if (rules.requireObjectRoot && transformed.schema.anyOf !== undefined) {
        warnings.push({
            path: "",
            keyword: "anyOf",
            provider: rules.provider,
            action: "warned",
            message:
                "The root schema must be an object and must not use anyOf.",
        });
        return { jsonSchema: undefined, warnings };
    }
    if (rules.requireObjectRoot && !isObjectSchemaNode(transformed.schema)) {
        warnings.push({
            path: "",
            keyword: "type",
            provider: rules.provider,
            action: "warned",
            message: "The root schema must be an object.",
        });
        return { jsonSchema: undefined, warnings };
    }

    if (transformed.warnings.some((warning) => warning.blocksSchema)) {
        return { jsonSchema: undefined, warnings };
    }

    if (rules.warnWhenRootIsNotObject && transformed.schema.type !== "object") {
        warnings.push({
            path: "",
            keyword: "type",
            provider: rules.provider,
            action: "warned",
            message:
                'The root type is not "object". Tool inputs are objects; the schema was left unchanged.',
        });
    }

    warnings.push(...measureSchemaLimits(transformed.schema, rules));
    return { jsonSchema: transformed.schema, warnings };
}

function passSchemaThrough(
    document: JsonSchemaObjectType,
    rules: ProviderRulesType,
): ConvertedToolSchemaType {
    const cloned = cloneJsonValue(document);
    const schema = isPlainObject(cloned) ? cloned : {};
    const warnings: ToolSchemaWarningType[] = [];
    if (rules.warnWhenRootIsNotObject && schema.type !== "object") {
        warnings.push({
            path: "",
            keyword: "type",
            provider: rules.provider,
            action: "warned",
            message:
                'The root type is not "object". MCP tool input should be an object; the schema was copied unchanged.',
        });
    }
    return { jsonSchema: schema, warnings };
}
