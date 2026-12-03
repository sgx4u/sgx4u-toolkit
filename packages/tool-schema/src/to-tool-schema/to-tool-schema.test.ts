import { describe, expect, it } from "vitest";
import { rulesCheckedAt, toToolSchema } from "../index.js";

/** A function whose `name` is empty, so error text says `a function`. */
function createAnonymousFunction(): () => undefined {
    return function () {
        return undefined;
    };
}

function createTaggedObject(tag: string): object {
    const value = Object.create(Object.create(null)) as {
        [Symbol.toStringTag]?: string;
    };
    value[Symbol.toStringTag] = tag;
    return value;
}

function createFunctionWithThrowingName(): object {
    return new Proxy(
        function parse() {
            return undefined;
        },
        {
            get(target, property, receiver) {
                if (property === "name") {
                    throw new Error("no");
                }

                return Reflect.get(target, property, receiver);
            },
        },
    );
}

function createArrayWithThrowingLength(): unknown[] {
    return new Proxy([1, 2, 3], {
        get(target, property, receiver) {
            if (property === "length") {
                throw new Error("no");
            }

            return Reflect.get(target, property, receiver);
        },
    });
}

const citySchema = {
    type: "object",
    properties: {
        city: { type: "string", description: "City name" },
    },
    required: ["city"],
};

function freezeDeep(value: unknown): void {
    if (value === null || typeof value !== "object") return;
    Object.freeze(value);
    if (Array.isArray(value)) {
        for (const item of value) freezeDeep(item);
        return;
    }
    for (const key of Object.keys(value)) {
        freezeDeep((value as Record<string, unknown>)[key]);
    }
}

describe("toToolSchema", () => {
    it("makes an OpenAI object strict and keeps supported keywords", () => {
        const result = toToolSchema({
            schema: {
                type: "object",
                properties: {
                    city: { type: "string", minLength: 1, format: "email" },
                    unit: { type: "string", enum: ["c", "f"] },
                },
            },
            provider: "openai",
        });

        expect(result?.jsonSchema).toEqual({
            type: "object",
            properties: {
                city: {
                    type: ["string", "null"],
                    minLength: 1,
                    format: "email",
                },
                unit: { type: ["string", "null"], enum: ["c", "f", null] },
            },
            additionalProperties: false,
            required: ["city", "unit"],
        });
        expect(result?.warnings.map((warning) => warning.keyword)).toEqual([
            "additionalProperties",
            "type",
            "type",
            "required",
        ]);
    });

    it("rewrites nullable and oneOf", () => {
        const result = toToolSchema({
            schema: {
                type: "object",
                properties: {
                    note: { type: "string", nullable: true, maxLength: 20 },
                    branch: {
                        oneOf: [{ type: "string" }, { type: "number" }],
                    },
                },
                required: ["note", "branch"],
            },
            provider: "openai",
            lossy: "describe",
        });

        const properties = result?.jsonSchema?.properties as {
            note: { type: unknown; maxLength?: number };
            branch: { anyOf?: unknown; description?: string };
        };
        expect(properties.note).toEqual({
            type: ["string", "null"],
            maxLength: 20,
        });
        expect(properties.branch.anyOf).toEqual([
            { type: "string" },
            { type: "number" },
        ]);
        expect(properties.branch.description).toBe(
            "Must match exactly one branch.",
        );
    });

    it("drops fine-tuned keywords and withholds the schema in error mode", () => {
        const schema = {
            type: "object",
            properties: {
                name: { type: "string", maxLength: 20, pattern: "^[a-z]+$" },
            },
            required: ["name"],
        };
        const dropped = toToolSchema({
            schema,
            provider: "openai",
            fineTuned: true,
            lossy: "drop",
        });
        expect(dropped?.jsonSchema?.properties).toEqual({
            name: { type: "string" },
        });
        expect(
            dropped?.warnings.some(
                (warning) => warning.keyword === "maxLength",
            ),
        ).toBe(true);

        const refused = toToolSchema({
            schema,
            provider: "openai",
            fineTuned: true,
            lossy: "error",
        });
        expect(refused?.jsonSchema).toBeUndefined();
        expect(refused?.warnings.length).toBeGreaterThan(0);
    });

    it("withholds an OpenAI root that is not an object or that uses anyOf", () => {
        expect(
            toToolSchema({ schema: { type: "string" }, provider: "openai" })
                ?.jsonSchema,
        ).toBeUndefined();
        expect(
            toToolSchema({
                schema: { anyOf: [{ type: "object", properties: {} }] },
                provider: "openai",
            })?.jsonSchema,
        ).toBeUndefined();
    });

    it("keeps a local ref and drops an external ref", () => {
        const kept = toToolSchema({
            schema: {
                type: "object",
                properties: { node: { $ref: "#/$defs/Node" } },
                required: ["node"],
                $defs: {
                    Node: {
                        type: "object",
                        properties: { name: { type: "string" } },
                        required: ["name"],
                    },
                },
            },
            provider: "openai",
        });
        expect(kept?.jsonSchema?.properties).toMatchObject({
            node: { $ref: "#/$defs/Node" },
        });

        const dropped = toToolSchema({
            schema: {
                type: "object",
                properties: { node: { $ref: "https://example.test/schema" } },
                required: ["node"],
            },
            provider: "openai",
            lossy: "describe",
        });
        expect(dropped?.jsonSchema?.properties).toEqual({
            node: {
                description: "Removed an external $ref.",
            },
        });
    });

    it("does not mutate the input and is idempotent", () => {
        const schema = {
            type: "object",
            properties: { city: { type: "string", minLength: 2 } },
        };
        freezeDeep(schema);
        const once = toToolSchema({ schema, provider: "openai" });
        const twice = toToolSchema({
            schema: once?.jsonSchema,
            provider: "openai",
        });
        expect(twice?.jsonSchema).toEqual(once?.jsonSchema);
        expect(schema.properties.city.minLength).toBe(2);
    });

    it("reads a Standard JSON Schema and falls back to draft-07", () => {
        const standard = {
            "~standard": {
                version: 1 as const,
                vendor: "example",
                jsonSchema: {
                    input(options: { target: string }) {
                        if (options.target === "draft-2020-12") {
                            throw new Error("unsupported");
                        }
                        return citySchema;
                    },
                    output() {
                        return {
                            type: "object",
                            properties: { ok: { type: "boolean" } },
                            required: ["ok"],
                        };
                    },
                },
            },
        };
        const input = toToolSchema({ schema: standard, provider: "openai" });
        expect(input?.jsonSchema?.properties).toMatchObject({
            city: { type: "string", description: "City name" },
        });
        const output = toToolSchema({
            schema: standard,
            provider: "openai",
            io: "output",
        });
        expect(output?.jsonSchema?.properties).toHaveProperty("ok");
    });

    it("reports a standard schema that cannot convert", () => {
        const standard = {
            "~standard": {
                version: 1 as const,
                vendor: "example",
                jsonSchema: {
                    input() {
                        throw new Error("nope");
                    },
                    output() {
                        throw new Error("nope");
                    },
                },
            },
        };
        const result = toToolSchema({ schema: standard, provider: "gemini" });
        expect(result?.jsonSchema).toBeUndefined();
        expect(result?.warnings[0]?.keyword).toBe("target");
    });

    it("returns undefined for a value that is not a schema", () => {
        expect(
            toToolSchema({ schema: "city", provider: "openai" }),
        ).toBeUndefined();
        expect(toToolSchema({ schema: null, provider: "mcp" })).toBeUndefined();
        expect(rulesCheckedAt).toBe("2026-11-30");
    });

    it("throws when options are not usable", () => {
        expect(() => toToolSchema(undefined as never)).toThrow(TypeError);
        expect(() =>
            toToolSchema({ schema: citySchema, provider: "nope" as "openai" }),
        ).toThrow(/provider/);
        expect(() =>
            toToolSchema({
                schema: citySchema,
                provider: "openai",
                lossy: "keep" as "drop",
            }),
        ).toThrow(/lossy/);
        expect(() =>
            toToolSchema({
                schema: citySchema,
                provider: "openai",
                io: "both" as "input",
            }),
        ).toThrow(/io/);
        expect(() =>
            toToolSchema({
                schema: citySchema,
                provider: "openai",
                fineTuned: "yes" as never,
            }),
        ).toThrow(/fineTuned/);
        expect(() => toToolSchema({ provider: "openai" } as never)).toThrow(
            /schema/,
        );
    });

    it.each([
        { options: undefined, received: "undefined", scenario: "undefined" },
        { options: null, received: "null", scenario: "null" },
        {
            options: createAnonymousFunction(),
            received: "a function",
            scenario: "an anonymous function",
        },
        {
            options: function parse() {
                return undefined;
            },
            received: "a function named parse",
            scenario: "a named function",
        },
        {
            options: [1, 2, 3],
            received: "an array of length 3",
            scenario: "an array",
        },
        { options: new Date(), received: "a Date", scenario: "a Date" },
        {
            options: new Error("no"),
            received: "an Error",
            scenario: "an Error",
        },
    ])("names $scenario as the received options", ({ options, received }) => {
        expect(() => toToolSchema(options as never)).toThrow(
            new TypeError(
                `toToolSchema: expected "options" to be an object, but received ${received}.`,
            ),
        );
    });

    it("describes Anthropic limits and rewrites oneOf", () => {
        const result = toToolSchema({
            schema: {
                type: "object",
                properties: {
                    name: {
                        type: "string",
                        minLength: 2,
                        maxLength: 20,
                        pattern: "^(?=a)abc$",
                    },
                    tags: {
                        type: "array",
                        minItems: 3,
                        items: { type: "string" },
                    },
                    choice: { oneOf: [{ type: "string" }, { type: "number" }] },
                },
                required: ["name"],
                allOf: [{ type: "object" }, { $ref: "#/$defs/Extra" }],
            },
            provider: "anthropic",
            lossy: "describe",
        });
        const name = (
            result?.jsonSchema?.properties as {
                name: {
                    description?: string;
                    pattern?: string;
                    minLength?: number;
                };
            }
        ).name;
        expect(name.minLength).toBeUndefined();
        expect(name.pattern).toBeUndefined();
        expect(name.description).toContain("Must be at least 2 characters.");
        expect(name.description).toContain("backreferences");
        expect(result?.jsonSchema?.additionalProperties).toBe(false);
        expect(
            (result?.jsonSchema?.properties as { choice: { anyOf?: unknown } })
                .choice.anyOf,
        ).toEqual([{ type: "string" }, { type: "number" }]);
    });

    it("removes a recursive Anthropic ref and warns for Gemini recursion", () => {
        const schema = {
            type: "object",
            properties: { child: { $ref: "#" } },
            required: ["child"],
        };
        const anthropic = toToolSchema({
            schema,
            provider: "anthropic",
            lossy: "error",
        });
        expect(anthropic?.jsonSchema).toBeUndefined();
        expect(
            anthropic?.warnings.some((warning) => warning.keyword === "$ref"),
        ).toBe(true);

        const gemini = toToolSchema({ schema, provider: "gemini" });
        expect(
            (gemini?.jsonSchema?.properties as { child: { $ref?: string } })
                .child.$ref,
        ).toBe("#");
        expect(
            gemini?.warnings.some((warning) => warning.action === "warned"),
        ).toBe(true);
    });

    it("drops keywords Gemini strips and keeps numeric bounds", () => {
        const result = toToolSchema({
            schema: {
                type: "object",
                properties: {
                    name: { type: "string", minLength: 2, maxLength: 8 },
                    age: {
                        type: "integer",
                        minimum: 0,
                        maximum: 120,
                        const: 1,
                    },
                },
                required: ["name", "age"],
            },
            provider: "gemini",
            lossy: "describe",
        });
        const properties = result?.jsonSchema?.properties as {
            name: { minLength?: number; description?: string };
            age: { minimum?: number; enum?: unknown[] };
        };
        expect(properties.name.minLength).toBeUndefined();
        expect(properties.name.description).toContain("at least 2");
        expect(properties.age.minimum).toBe(0);
        expect(properties.age.enum).toEqual([1]);
    });

    it("copies an MCP schema and warns when the root is not an object", () => {
        const objectSchema = toToolSchema({
            schema: citySchema,
            provider: "mcp",
        });
        expect(objectSchema?.jsonSchema).toEqual(citySchema);
        expect(objectSchema?.warnings).toEqual([]);

        const stringSchema = toToolSchema({
            schema: { type: "string", minLength: 2 },
            provider: "mcp",
        });
        expect(stringSchema?.jsonSchema).toEqual({
            type: "string",
            minLength: 2,
        });
        expect(stringSchema?.warnings[0]?.keyword).toBe("type");
        expect(stringSchema?.jsonSchema).not.toBe(
            toToolSchema({
                schema: { type: "string", minLength: 2 },
                provider: "mcp",
            })?.jsonSchema,
        );
    });

    it("warns when an OpenAI schema is nested past ten levels", () => {
        let schema: Record<string, unknown> = { type: "string" };
        for (let depth = 0; depth < 11; depth += 1) {
            schema = {
                type: "object",
                properties: { child: schema },
                required: ["child"],
            };
        }
        const result = toToolSchema({ schema, provider: "openai" });
        expect(
            result?.warnings.some((warning) => warning.keyword === "nesting"),
        ).toBe(true);
    });

    it("warns when Anthropic optional and union counts are too high", () => {
        const properties: Record<string, unknown> = {};
        for (let index = 0; index < 25; index += 1) {
            properties[`field${index}`] = {
                anyOf: [{ type: "string" }, { type: "number" }],
            };
        }
        const result = toToolSchema({
            schema: { type: "object", properties },
            provider: "anthropic",
        });
        expect(
            result?.warnings.some((warning) => warning.keyword === "required"),
        ).toBe(true);
        expect(
            result?.warnings.some((warning) => warning.keyword === "anyOf"),
        ).toBe(true);
    });

    it("moves definitions into $defs and rejects a bad format", () => {
        const result = toToolSchema({
            schema: {
                type: "object",
                properties: { id: { type: "string", format: "uri" } },
                required: ["id"],
                definitions: {
                    Extra: { type: "string" },
                },
            },
            provider: "openai",
        });
        expect(result?.jsonSchema?.$defs).toEqual({
            Extra: { type: "string" },
        });
        expect(result?.jsonSchema?.definitions).toBeUndefined();
        const id = (
            result?.jsonSchema?.properties as { id: { format?: string } }
        ).id;
        expect(id.format).toBeUndefined();
    });
});

describe("toToolSchema received-value wording", () => {
    it.each([
        {
            value: new Uint8Array(2),
            received: "an Uint8Array",
            scenario: "a Uint8Array",
        },
        {
            value: createTaggedObject("Module"),
            received: "a Module",
            scenario: "a tagged object",
        },
        {
            value: createTaggedObject("URL"),
            received: "an URL",
            scenario: "a vowel-tagged object",
        },
        {
            value: Object.create(Object.create(null)),
            received: "an object",
            scenario: "a nameless object",
        },
        {
            value: createArrayWithThrowingLength(),
            received: "an object",
            scenario: "an array whose length throws",
        },
        {
            value: createFunctionWithThrowingName(),
            received: "a function",
            scenario: "a function whose name throws",
        },
    ])("names $scenario in the error message", ({ value, received }) => {
        expect(() => toToolSchema(value as never)).toThrow(
            new TypeError(
                `toToolSchema: expected "options" to be an object, but received ${received}.`,
            ),
        );
    });
});
