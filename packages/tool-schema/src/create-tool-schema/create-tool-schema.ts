import { isPlainObject } from "@sgx4u/object";
import { checkToolSchema } from "../check-tool-schema/check-tool-schema.js";
import { toTool } from "../to-tool/to-tool.js";
import { toToolSchema } from "../to-tool-schema/to-tool-schema.js";
import { formatExpectedError } from "@sgx4u/internal";

import { readToolSchemaSettings } from "../utils/read-tool-schema-settings.util.js";
import type {
    BoundCheckToolSchemaOptionsType,
    BoundToToolOptionsType,
    BoundToToolSchemaOptionsType,
    CreateToolSchemaOptionsType,
    ToolSchemaInstanceType,
} from "./create-tool-schema.type.js";

/**
 * Returns tool schema helpers with provider, lossy mode, and io bound as defaults.
 *
 * A defined field on one call replaces the stored default for that call.
 * An omitted field, or one set to `undefined`, keeps the stored default.
 * `provider` stays bound. Two instances do not share option objects, and
 * the package functions keep their own defaults. Nothing is written to
 * module state.
 *
 * @throws {TypeError} When `options` is not an object, or `provider`, `lossy`, `io`, or `fineTuned` has the wrong type.
 * @example
 * createToolSchema({ provider: "openai" }).toToolSchema({
 *   schema: { type: "object", properties: {} },
 * });
 */
export function createToolSchema(
    options: CreateToolSchemaOptionsType,
): ToolSchemaInstanceType {
    if (!isPlainObject(options)) {
        throw new TypeError(
            formatExpectedError(
                "createToolSchema",
                "options",
                "an object",
                options,
            ),
        );
    }

    const settings = readToolSchemaSettings(
        { ...options, schema: {} },
        "createToolSchema",
    );
    const defaults = Object.freeze({
        provider: settings.provider,
        lossy: settings.lossy,
        io: settings.io,
        fineTuned: settings.fineTuned,
    });

    return {
        toToolSchema(callOptions: BoundToToolSchemaOptionsType) {
            return toToolSchema({
                schema: callOptions.schema,
                provider: defaults.provider,
                lossy: callOptions.lossy ?? defaults.lossy,
                io: callOptions.io ?? defaults.io,
                fineTuned: callOptions.fineTuned ?? defaults.fineTuned,
            });
        },
        toTool(callOptions: BoundToToolOptionsType) {
            return toTool({
                name: callOptions.name,
                schema: callOptions.schema,
                provider: defaults.provider,
                lossy: callOptions.lossy ?? defaults.lossy,
                io: callOptions.io ?? defaults.io,
                fineTuned: callOptions.fineTuned ?? defaults.fineTuned,
                ...(callOptions.description !== undefined
                    ? { description: callOptions.description }
                    : {}),
                ...(callOptions.format !== undefined
                    ? { format: callOptions.format }
                    : {}),
            });
        },
        checkToolSchema(callOptions: BoundCheckToolSchemaOptionsType) {
            return checkToolSchema({
                schema: callOptions.schema,
                provider: defaults.provider,
                lossy: callOptions.lossy ?? defaults.lossy,
                io: callOptions.io ?? defaults.io,
                fineTuned: callOptions.fineTuned ?? defaults.fineTuned,
                ...(callOptions.schemas !== undefined
                    ? { schemas: callOptions.schemas }
                    : {}),
            });
        },
    };
}
