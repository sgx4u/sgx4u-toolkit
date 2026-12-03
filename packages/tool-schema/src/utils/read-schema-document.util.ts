import { isPlainObject } from "@sgx4u/object";
import type { JsonSchemaObjectType } from "../types/json-schema-object.type.js";
import type { ToolSchemaIoType } from "../types/tool-schema-provider.type.js";

/** A schema document ready to transform, or why it could not be read. */
export type ReadSchemaDocumentResultType =
    | { status: "ready"; document: JsonSchemaObjectType }
    | { status: "not-schema" }
    | { status: "unreadable"; message: string };

const schemaTargets = ["draft-2020-12", "draft-07"] as const;

/**
 * Reads a Standard JSON Schema or a plain JSON Schema object.
 *
 * Standard JSON Schema is tried first, including class instances and
 * callable schemas such as ArkType types. The
 * converter is called with `"draft-2020-12"`, then `"draft-07"` when the
 * first call throws or returns a non-object. A plain object that does not
 * implement the standard is the document itself. Anything else is not a
 * schema. The returned document is the converter result or the same object
 * the caller passed; the transform copies it before writing.
 */
export function readSchemaDocument(
    schema: unknown,
    io: ToolSchemaIoType,
): ReadSchemaDocumentResultType {
    if (isStandardJsonSchema(schema)) {
        const convert = schema["~standard"].jsonSchema[io];
        for (const target of schemaTargets) {
            const document = convertTarget(convert, target);
            if (document) return { status: "ready", document };
        }
        return {
            status: "unreadable",
            message:
                "The schema could not produce JSON Schema for draft-2020-12 or draft-07.",
        };
    }

    if (isPlainObject(schema)) return { status: "ready", document: schema };
    return { status: "not-schema" };
}

function isStandardJsonSchema(value: unknown): value is {
    readonly "~standard": {
        readonly jsonSchema: {
            readonly input: (options: {
                readonly target: string;
            }) => Record<string, unknown>;
            readonly output: (options: {
                readonly target: string;
            }) => Record<string, unknown>;
        };
    };
} {
    // ArkType schemas are callable, so a function can carry `~standard` too.
    if (typeof value !== "object" && typeof value !== "function") return false;
    if (value === null || !("~standard" in value)) return false;
    const standard = value["~standard"];
    if (typeof standard !== "object" || standard === null) return false;
    if (!("jsonSchema" in standard)) return false;
    const jsonSchema = standard.jsonSchema;
    if (typeof jsonSchema !== "object" || jsonSchema === null) return false;
    if (!("input" in jsonSchema) || !("output" in jsonSchema)) return false;
    return (
        typeof jsonSchema.input === "function" &&
        typeof jsonSchema.output === "function"
    );
}

function convertTarget(
    convert: (options: { readonly target: string }) => Record<string, unknown>,
    target: string,
): JsonSchemaObjectType | undefined {
    try {
        const document = convert({ target });
        if (isPlainObject(document)) return document;
        return undefined;
    } catch {
        return undefined;
    }
}
