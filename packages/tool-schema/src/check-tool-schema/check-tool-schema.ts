import { isPlainObject } from "@sgx4u/object";
import { anthropicMaximumStrictTools } from "../data/anthropic-rules.data.js";
import { readToolSchemaSettings } from "../utils/read-tool-schema-settings.util.js";
import { toToolSchema } from "../to-tool-schema/to-tool-schema.js";
import type { ToolSchemaWarningType } from "../types/tool-schema-warning.type.js";
import { formatExpectedError } from "@sgx4u/internal";

import { countSchemaParameters } from "../utils/schema-limits.util.js";
import { schemaPointer } from "../utils/schema-pointer.util.js";
import type { CheckToolSchemaOptionsType } from "./check-tool-schema.type.js";

/**
 * Lists the warnings `toToolSchema` would produce for the same schema.
 *
 * The converted schema is discarded. Pass `schemas` when several tools share
 * one Anthropic request so the 20-tool, 24-optional, and 16-union limits
 * are counted across that request.
 *
 * @returns `undefined` when `schema` is not a Standard JSON Schema or a plain JSON Schema object.
 * @throws {TypeError} When `options` is not an object, or `schemas` is present and is not an array.
 * @example
 * checkToolSchema({
 *   schema: { type: "object", properties: { name: { type: "string", minLength: 2 } } },
 *   provider: "anthropic",
 * });
 */
export function checkToolSchema(
    options: CheckToolSchemaOptionsType,
): ToolSchemaWarningType[] | undefined {
    const settings = readToolSchemaSettings(options, "checkToolSchema");
    const converted = toToolSchema(settings);
    if (converted === undefined) return undefined;

    const warnings = [...converted.warnings];
    if (!Object.hasOwn(options, "schemas") || options.schemas === undefined) {
        return warnings;
    }
    if (!Array.isArray(options.schemas)) {
        throw new TypeError(
            formatExpectedError(
                "checkToolSchema",
                "options.schemas",
                "an array",
                options.schemas,
            ),
        );
    }

    const schemasForLimits = [];
    if (isPlainObject(converted.jsonSchema)) {
        schemasForLimits.push(converted.jsonSchema);
    }
    let acceptedTools = converted.jsonSchema === undefined ? 0 : 1;

    for (let index = 0; index < options.schemas.length; index += 1) {
        const extra = options.schemas[index];
        // `undefined` is not a schema either. `toToolSchema` would throw for it.
        const extraConverted =
            extra === undefined
                ? undefined
                : toToolSchema({ ...settings, schema: extra });
        const prefix = schemaPointer(["schemas", index]);
        if (extraConverted === undefined) {
            warnings.push({
                path: prefix,
                keyword: "schema",
                provider: settings.provider,
                action: "warned",
                message:
                    "This value is not a Standard JSON Schema or a plain JSON Schema object.",
            });
            continue;
        }
        for (const warning of extraConverted.warnings) {
            warnings.push({
                ...warning,
                path: warning.path === "" ? prefix : `${prefix}${warning.path}`,
            });
        }
        if (isPlainObject(extraConverted.jsonSchema)) {
            schemasForLimits.push(extraConverted.jsonSchema);
            acceptedTools += 1;
        }
    }

    if (settings.provider === "anthropic") {
        warnings.push(
            ...anthropicRequestWarnings(acceptedTools, schemasForLimits),
        );
    }
    return warnings;
}

function anthropicRequestWarnings(
    toolCount: number,
    schemas: readonly Record<string, unknown>[],
): ToolSchemaWarningType[] {
    const warnings: ToolSchemaWarningType[] = [];
    if (toolCount > anthropicMaximumStrictTools) {
        warnings.push({
            path: "",
            keyword: "tools",
            provider: "anthropic",
            action: "warned",
            message: `This request has ${toolCount} strict tools. Anthropic allows ${anthropicMaximumStrictTools}.`,
        });
    }

    let optionalParameters = 0;
    let unionParameters = 0;
    for (const schema of schemas) {
        const counts = countSchemaParameters(schema);
        optionalParameters += counts.optionalParameters;
        unionParameters += counts.unionParameters;
    }
    if (optionalParameters > 24) {
        warnings.push({
            path: "",
            keyword: "required",
            provider: "anthropic",
            action: "warned",
            message: `This request has ${optionalParameters} optional parameters. Anthropic strict mode allows 24.`,
        });
    }
    if (unionParameters > 16) {
        warnings.push({
            path: "",
            keyword: "anyOf",
            provider: "anthropic",
            action: "warned",
            message: `This request has ${unionParameters} union-typed parameters. Anthropic strict mode allows 16.`,
        });
    }
    return warnings;
}
