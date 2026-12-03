import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { toToolSchema } from "../index.js";

const unsupportedOpenAIKeywords = [
    "allOf",
    "not",
    "oneOf",
    "if",
    "then",
    "else",
    "dependentRequired",
    "dependentSchemas",
    "nullable",
    "prefixItems",
    "uniqueItems",
];

function freezeDeep(value: unknown): void {
    if (value === null || typeof value !== "object") return;
    Object.freeze(value);
    if (Array.isArray(value)) {
        for (const item of value) freezeDeep(item);
        return;
    }
    for (const key of Object.keys(value as Record<string, unknown>)) {
        freezeDeep((value as Record<string, unknown>)[key]);
    }
}

function schemaArbitrary(): fc.Arbitrary<Record<string, unknown>> {
    const leaf: fc.Arbitrary<Record<string, unknown>> = fc
        .record(
            {
                type: fc.constantFrom("string", "number", "integer", "boolean"),
                minLength: fc.integer({ min: 0, max: 4 }),
                maxLength: fc.integer({ min: 0, max: 8 }),
                minimum: fc.integer({ min: 0, max: 5 }),
                pattern: fc.constantFrom("^[a-z]+$", "\\d+"),
                format: fc.constantFrom("email", "uri", "uuid"),
                nullable: fc.boolean(),
                valueList: fc.constantFrom(
                    undefined,
                    { enum: ["a", "b"] },
                    { enum: [1, 2, 3] },
                    { const: "a" },
                    { const: 1 },
                ),
            },
            { requiredKeys: ["type"] },
        )
        .map(({ valueList, ...keywords }) => ({ ...keywords, ...valueList }));

    return fc.letrec<{ schema: Record<string, unknown> }>((tie) => ({
        schema: fc.oneof(
            leaf,
            fc.record(
                {
                    type: fc.constant("object"),
                    properties: fc.dictionary(
                        fc.constantFrom("city", "name", "count", "note"),
                        tie("schema"),
                        { minKeys: 0, maxKeys: 3 },
                    ),
                    allOf: fc.constant([{ type: "object" }]),
                    oneOf: fc.constant([
                        { type: "string" },
                        { type: "number" },
                    ]),
                },
                { requiredKeys: ["type", "properties"] },
            ),
        ),
    })).schema;
}

function objectsAreClosed(value: unknown): boolean {
    if (Array.isArray(value))
        return value.every((item) => objectsAreClosed(item));
    if (value === null || typeof value !== "object") return true;
    const record = value as Record<string, unknown>;
    const isObject =
        record.type === "object" ||
        (Array.isArray(record.type) && record.type.includes("object")) ||
        (record.properties !== null && typeof record.properties === "object");
    if (
        isObject &&
        record.properties !== null &&
        typeof record.properties === "object" &&
        !Array.isArray(record.properties)
    ) {
        if (record.additionalProperties !== false) return false;
        const keys = Object.keys(record.properties);
        const required = record.required;
        if (!Array.isArray(required)) return false;
        if (required.length !== keys.length) return false;
        if (!keys.every((key, index) => required[index] === key)) {
            return false;
        }
    }
    return Object.values(record).every((child) => objectsAreClosed(child));
}

function containsKeyword(value: unknown, keyword: string): boolean {
    if (Array.isArray(value)) {
        return value.some((item) => containsKeyword(item, keyword));
    }
    if (value === null || typeof value !== "object") return false;
    const record = value as Record<string, unknown>;
    if (Object.hasOwn(record, keyword)) return true;
    return Object.values(record).some((child) =>
        containsKeyword(child, keyword),
    );
}

/** Whether a JSON value `null` passes this schema, for the keywords the generator uses. */
function acceptsNull(schema: unknown): boolean {
    if (schema === true) return true;
    if (schema === null || typeof schema !== "object") return false;
    const node = schema as Record<string, unknown>;
    if (Array.isArray(node.anyOf)) return node.anyOf.some(acceptsNull);

    const type = node.type;
    const typeAllows =
        type === undefined ||
        type === "null" ||
        (Array.isArray(type) && type.includes("null"));
    const enumAllows = !Array.isArray(node.enum) || node.enum.includes(null);
    const constAllows = !Object.hasOwn(node, "const") || node.const === null;
    return typeAllows && enumAllows && constAllows;
}

/** Every property schema of every object in `schema`. */
function propertySchemas(schema: unknown): unknown[] {
    if (Array.isArray(schema)) return schema.flatMap(propertySchemas);
    if (schema === null || typeof schema !== "object") return [];
    const record = schema as Record<string, unknown>;
    const own =
        record.properties !== null && typeof record.properties === "object"
            ? Object.values(record.properties)
            : [];
    return [...own, ...Object.values(record).flatMap(propertySchemas)];
}

describe("toToolSchema properties", () => {
    it("lets every OpenAI property accept null when no property was required", () => {
        // The generator never sets `required`, so OpenAI lists every property
        // as required and must let each one be null, enum and const included.
        fc.assert(
            fc.property(schemaArbitrary(), (schema) => {
                const result = toToolSchema({
                    schema,
                    provider: "openai",
                    lossy: "drop",
                });
                if (result?.jsonSchema === undefined) return true;
                for (const property of propertySchemas(result.jsonSchema)) {
                    expect(acceptsNull(property)).toBe(true);
                }
                return true;
            }),
            { seed: 20_261_203, numRuns: 100 },
        );
    });

    it("drops Anthropic and Gemini unsupported keywords without mutating the input", () => {
        fc.assert(
            fc.property(schemaArbitrary(), (schema) => {
                const before = JSON.stringify(schema);
                freezeDeep(schema);
                for (const provider of ["anthropic", "gemini"] as const) {
                    const first = toToolSchema({
                        schema,
                        provider,
                        lossy: "drop",
                    });
                    const second = toToolSchema({
                        schema,
                        provider,
                        lossy: "drop",
                    });
                    expect(second).toEqual(first);
                    if (first?.jsonSchema === undefined) continue;
                    const again = toToolSchema({
                        schema: first.jsonSchema,
                        provider,
                        lossy: "drop",
                    });
                    expect(again?.jsonSchema).toEqual(first.jsonSchema);
                    for (const keyword of [
                        "minLength",
                        "maxLength",
                        "oneOf",
                        "not",
                        "uniqueItems",
                    ]) {
                        expect(containsKeyword(first.jsonSchema, keyword)).toBe(
                            false,
                        );
                    }
                }
                expect(JSON.stringify(schema)).toBe(before);
                return true;
            }),
            { seed: 20_261_203, numRuns: 25 },
        );
    });

    it("keeps OpenAI output closed, deterministic, and free of unsupported keywords", () => {
        fc.assert(
            fc.property(schemaArbitrary(), (schema) => {
                const before = JSON.stringify(schema);
                freezeDeep(schema);
                const first = toToolSchema({
                    schema,
                    provider: "openai",
                    lossy: "drop",
                });
                const second = toToolSchema({
                    schema,
                    provider: "openai",
                    lossy: "drop",
                });
                expect(JSON.stringify(schema)).toBe(before);
                expect(second).toEqual(first);
                if (first?.jsonSchema === undefined) return true;
                expect(objectsAreClosed(first.jsonSchema)).toBe(true);
                for (const keyword of unsupportedOpenAIKeywords) {
                    expect(containsKeyword(first.jsonSchema, keyword)).toBe(
                        false,
                    );
                }
                const again = toToolSchema({
                    schema: first.jsonSchema,
                    provider: "openai",
                    lossy: "drop",
                });
                expect(again?.jsonSchema).toEqual(first.jsonSchema);
                return true;
            }),
            { seed: 20_261_203, numRuns: 40 },
        );
    });
});
