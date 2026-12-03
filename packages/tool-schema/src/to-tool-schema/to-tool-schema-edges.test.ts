import { describe, expect, it } from "vitest";
import { checkAnthropicToolSchema, toAnthropicTool } from "../anthropic.js";
import {
    checkToolSchema,
    createToolSchema,
    toTool,
    toToolSchema,
} from "../index.js";
import { checkGeminiToolSchema, toGeminiTool } from "../gemini.js";
import { checkMCPToolSchema, toMCPTool } from "../mcp.js";
import { checkOpenAIToolSchema, toOpenAITool } from "../openai.js";

describe("edge cases", () => {
    it("describes every dropped constraint family", () => {
        const result = toToolSchema({
            schema: {
                type: "object",
                description: "Person",
                properties: {
                    name: {
                        type: "string",
                        minLength: 1,
                        maxLength: 4,
                        pattern: "a\\1",
                        format: "uri",
                        minProperties: 1,
                        maxProperties: 2,
                    },
                    score: {
                        type: "number",
                        minimum: 0,
                        maximum: 1,
                        exclusiveMinimum: 0,
                        exclusiveMaximum: 2,
                        multipleOf: 0.5,
                    },
                    tags: {
                        type: "array",
                        minItems: 4,
                        maxItems: 8,
                        uniqueItems: true,
                        contains: { type: "string" },
                        minContains: 1,
                        maxContains: 2,
                        prefixItems: [{ type: "string" }],
                    },
                },
                allOf: [{ type: "object" }],
                not: { type: "string" },
                if: { type: "object" },
                then: { type: "object" },
                else: { type: "object" },
                dependentRequired: { name: ["score"] },
                dependentSchemas: { name: { type: "object" } },
                patternProperties: { "^x": { type: "string" } },
                default: "n/a",
                examples: ["a"],
                $schema: "https://example.test/schema",
                unevaluatedProperties: false,
            },
            provider: "gemini",
            lossy: "describe",
        });
        const description = JSON.stringify(result?.jsonSchema);
        expect(description).toContain("Must be at least 1 character.");
        expect(description).toContain("Must be at most 4 characters.");
        expect(description).toContain("Must be greater than 0.");
        expect(description).toContain("Must be less than 2.");
        expect(description).toContain("Must be a multiple of 0.5.");
        expect(description).toContain("Must have at least 1 property.");
        expect(description).toContain("Must have at most 2 properties.");
        expect(description).toContain("Must contain at least 1 matching item.");
        expect(description).toContain("Must contain at most 2 matching items.");
        expect(description).toContain("Items must be unique.");
        expect(description).toContain("Must contain a matching item.");
        expect(description).toContain("Must match every combined schema.");
        expect(description).toContain("Must not match the rejected schema.");
        expect(description).toContain("Must follow the conditional schema.");
        expect(description).toContain("Must satisfy the dependent schema.");
        expect(description).toContain(
            "Property names must match the declared patterns.",
        );
        expect(description).toContain("The default value is");
        expect(description).toContain(
            "Dropped unsupported keyword unevaluatedProperties.",
        );
        // Annotations leave no sentence behind.
        expect(description).not.toContain("$schema");
        expect(description).not.toContain("examples");
    });

    it("turns an optional $ref property into a null union and keeps its annotations", () => {
        const result = toToolSchema({
            schema: {
                type: "object",
                properties: {
                    ref: {
                        $ref: "#/$defs/Node",
                        description: "Node",
                        title: "Node",
                    },
                },
                $defs: { Node: { type: "string" } },
            },
            provider: "openai",
            lossy: "drop",
        });
        const properties = result?.jsonSchema?.properties as Record<
            string,
            { anyOf?: unknown[]; description?: string; title?: string }
        >;

        expect(properties.ref).toEqual({
            anyOf: [{ $ref: "#/$defs/Node" }, { type: "null" }],
            description: "Node",
            title: "Node",
        });
    });

    it("wraps an annotation-only optional property in a null union", () => {
        const result = toToolSchema({
            schema: {
                type: "object",
                properties: {
                    bare: { description: "Only a note", title: "Note" },
                },
            },
            provider: "openai",
            lossy: "drop",
        });
        const properties = result?.jsonSchema?.properties as Record<
            string,
            { description?: string; title?: string }
        >;

        expect(properties.bare?.description).toBe("Only a note");
        expect(properties.bare?.title).toBe("Note");
    });

    it("leaves optional properties that already allow null unchanged", () => {
        const result = toToolSchema({
            schema: {
                type: "object",
                properties: {
                    listed: { type: ["string", "null"] },
                    named: { enum: ["a", null] },
                    nothing: { type: "null" },
                    fixed: { const: null },
                    joined: { anyOf: [{ type: "string" }, { type: "null" }] },
                },
            },
            provider: "openai",
            lossy: "drop",
        });

        expect(result?.jsonSchema?.properties).toEqual({
            listed: { type: ["string", "null"] },
            named: { enum: ["a", null] },
            nothing: { type: "null" },
            fixed: { const: null },
            joined: { anyOf: [{ type: "string" }, { type: "null" }] },
        });
    });

    it("drops malformed keywords without throwing", () => {
        const result = toToolSchema({
            schema: {
                type: "object",
                properties: { flag: true },
                nullable: false,
                oneOf: "nope",
                items: [{ type: "string" }],
                minimum: "high",
                propertiesNote: () => "skip",
            },
            provider: "openai",
            lossy: "drop",
        });
        const keywords = result?.warnings.map((warning) => warning.keyword);

        expect(result?.jsonSchema).toBeDefined();
        expect(keywords).toEqual(
            expect.arrayContaining([
                "nullable",
                "oneOf",
                "items",
                "minimum",
                "propertiesNote",
            ]),
        );
    });

    it("keeps the $defs entry when definitions repeats its name", () => {
        const result = toToolSchema({
            schema: {
                type: "object",
                properties: {},
                $defs: { Node: { type: "string" }, Shared: { type: "number" } },
                definitions: { Shared: true, Extra: "nope" },
            },
            provider: "openai",
            lossy: "drop",
        });

        expect(result?.jsonSchema?.$defs).toEqual({
            Node: { type: "string" },
            Shared: { type: "number" },
            Extra: "nope",
        });
    });

    it("points the cycle warning at the cyclic node", () => {
        const cyclic: Record<string, unknown> = { type: "object" };
        cyclic.properties = { self: cyclic };

        const cycle = toToolSchema({ schema: cyclic, provider: "openai" });

        expect(
            cycle?.warnings.find((warning) => warning.keyword === "schema"),
        ).toEqual({
            path: "/properties/self",
            keyword: "schema",
            provider: "openai",
            action: "dropped",
            message: "Removed a cyclic schema object.",
        });
    });

    it("withholds a schema with a JavaScript cycle in error mode", () => {
        const cyclic: Record<string, unknown> = { type: "object" };
        cyclic.properties = { self: cyclic };

        const cycle = toToolSchema({
            schema: cyclic,
            provider: "openai",
            lossy: "error",
        });

        expect(cycle?.jsonSchema).toBeUndefined();
        expect(
            cycle?.warnings.some(
                (warning) =>
                    warning.keyword === "schema" &&
                    warning.path === "/properties/self",
            ),
        ).toBe(true);
    });

    it("rejects bad patterns and keeps a named group", () => {
        const patterns = [
            "\\1",
            "a\\b",
            "a\\B",
            "(?<=a)b",
            "(?<name>a)",
            "a\\k<name>",
        ];
        for (const pattern of patterns) {
            const result = toToolSchema({
                schema: {
                    type: "object",
                    properties: { code: { type: "string", pattern } },
                    required: ["code"],
                },
                provider: "anthropic",
                lossy: "drop",
            });
            const kept = (
                result?.jsonSchema?.properties as { code: { pattern?: string } }
            ).code.pattern;
            if (pattern === "(?<name>a)") expect(kept).toBe(pattern);
            else expect(kept).toBeUndefined();
        }
    });

    it("handles mutual recursion, bad types, and a standard schema miss", () => {
        const mutual = toToolSchema({
            schema: {
                type: "object",
                properties: { start: { $ref: "#/$defs/A" } },
                required: ["start"],
                $defs: {
                    A: {
                        type: "object",
                        properties: { next: { $ref: "#/$defs/B" } },
                    },
                    B: {
                        type: "object",
                        properties: { next: { $ref: "#/$defs/A" } },
                    },
                },
            },
            provider: "anthropic",
            lossy: "drop",
        });
        expect(
            mutual?.warnings.some((warning) =>
                warning.message.includes("recursive"),
            ),
        ).toBe(true);

        const types = toToolSchema({
            schema: {
                type: "object",
                properties: {
                    bad: { type: "widget" },
                    empty: { type: ["widget"] },
                    weird: { type: 1 },
                    both: {
                        anyOf: [{ type: "string" }],
                        oneOf: [{ type: "number" }],
                        type: "string",
                        properties: { nested: { type: "string" } },
                    },
                    choice: { const: "a", enum: ["a", "b"] },
                    blob: { const: { nested: true } },
                },
                required: ["bad", "empty", "weird", "both", "choice", "blob"],
            },
            provider: "gemini",
            lossy: "drop",
        });
        expect(types?.jsonSchema?.properties).toBeDefined();

        const standard = {
            "~standard": {
                version: 1 as const,
                vendor: "example",
                jsonSchema: {
                    input(options: { target: string }) {
                        if (options.target === "draft-2020-12") return 1;
                        return { type: "object", properties: {} };
                    },
                    output() {
                        return { type: "object", properties: {} };
                    },
                },
            },
        };
        expect(
            toToolSchema({ schema: standard, provider: "mcp" })?.jsonSchema,
        ).toMatchObject({ type: "object" });
        expect(
            toToolSchema({
                schema: { "~standard": null, type: "object" },
                provider: "mcp",
            })?.jsonSchema,
        ).toMatchObject({ type: "object" });
    });

    it("warns on OpenAI size limits", () => {
        const properties: Record<string, unknown> = {};
        for (let index = 0; index < 5001; index += 1) {
            properties[`p${index}`] = { type: "string" };
        }
        const many = toToolSchema({
            schema: {
                type: "object",
                properties,
                required: Object.keys(properties),
            },
            provider: "openai",
            lossy: "drop",
        });
        expect(
            many?.warnings.some((warning) => warning.keyword === "properties"),
        ).toBe(true);

        const values = Array.from({ length: 251 }, () => "x".repeat(60));
        const wide = toToolSchema({
            schema: {
                type: "object",
                properties: { choice: { type: "string", enum: values } },
                required: ["choice"],
                $defs: { Long: { const: "y".repeat(120001) } },
            },
            provider: "openai",
        });
        expect(
            wide?.warnings.some((warning) => warning.keyword === "enum"),
        ).toBe(true);
        expect(
            wide?.warnings.some((warning) => warning.keyword === "const"),
        ).toBe(true);
    });

    it("checks provider subpaths and bound calls", () => {
        expect(checkOpenAIToolSchema({ schema: 1 })).toBeUndefined();
        expect(checkAnthropicToolSchema({ schema: 1 })).toBeUndefined();
        expect(checkGeminiToolSchema({ schema: 1 })).toBeUndefined();
        expect(checkMCPToolSchema({ schema: 1 })).toBeUndefined();

        expect(
            toOpenAITool({
                name: "get_weather",
                schema: { type: "string" },
                lossy: "error",
            })?.tool,
        ).toBeUndefined();
        expect(
            toAnthropicTool({
                name: "get_weather",
                description: "Look up weather",
                schema: {
                    type: "object",
                    properties: { city: { type: "string", minLength: 1 } },
                },
                lossy: "error",
            })?.tool,
        ).toBeUndefined();
        expect(
            toGeminiTool({
                name: "get_weather",
                description: "Look up weather",
                schema: { type: "object", properties: {} },
            })?.tool,
        ).toMatchObject({ description: "Look up weather" });
        expect(
            toMCPTool({
                name: "get_weather",
                description: "Look up weather",
                schema: { type: "object", properties: {} },
            })?.tool,
        ).toMatchObject({ description: "Look up weather" });

        const tools = createToolSchema({ provider: "openai" });
        expect(
            tools.toTool({
                name: "get_weather",
                description: "Weather",
                format: "chat-completions",
                schema: { type: "object", properties: {} },
            })?.tool,
        ).toMatchObject({
            type: "function",
            function: { description: "Weather" },
        });
        expect(
            tools
                .checkToolSchema({
                    schema: { type: "object", properties: {} },
                    schemas: [{ type: "string" }],
                })
                ?.some((warning) => warning.keyword === "type"),
        ).toBe(true);

        expect(() =>
            toToolSchema({ schema: {}, provider: 1n as never }),
        ).toThrow(TypeError);
        expect(() =>
            toToolSchema({ schema: {}, provider: Symbol("x") as never }),
        ).toThrow(TypeError);
        expect(() => toToolSchema((() => undefined) as never)).toThrow(
            TypeError,
        );
    });

    it("fills the remaining keyword and null-union shapes", () => {
        const described = JSON.stringify(
            toToolSchema({
                schema: {
                    type: "object",
                    properties: {
                        score: { type: "number", minimum: 0, maximum: 3 },
                        tags: { type: "array", minItems: 4, maxItems: 9 },
                    },
                },
                provider: "anthropic",
                lossy: "describe",
            })?.jsonSchema,
        );
        expect(described).toContain("Must be at least 0.");
        expect(described).toContain("Must be at most 3.");
        expect(described).toContain("Must have at least 4 items.");
        expect(described).toContain("Must have at most 9 items.");

        const unions = toToolSchema({
            schema: {
                type: "object",
                properties: {
                    codes: { type: ["string", "integer"] },
                    label: { enum: ["a", "b"] },
                    alt: { anyOf: [{ type: "string" }] },
                    shaped: { pattern: "^a$" },
                    marked: { const: null },
                },
            },
            provider: "openai",
        });
        const properties = unions?.jsonSchema?.properties as Record<
            string,
            { type?: unknown; enum?: unknown; anyOf?: unknown }
        >;
        expect(properties.codes?.type).toEqual(["string", "integer", "null"]);
        expect(properties.label?.enum).toEqual(["a", "b", null]);
        expect(properties.alt?.anyOf).toEqual([
            { type: "string" },
            { type: "null" },
        ]);
        expect(properties.shaped?.anyOf).toBeDefined();

        expect(
            toOpenAITool({ name: "get_weather", schema: 1 }),
        ).toBeUndefined();
        expect(
            toMCPTool({
                name: "get_weather",
                description: "Now",
                schema: { type: "object", properties: {} },
                io: "output",
            })?.tool,
        ).toMatchObject({
            description: "Now",
            outputSchema: expect.any(Object),
        });
        expect(
            toToolSchema({
                schema: {
                    type: "object",
                    properties: { value: { const: null } },
                    required: ["value"],
                },
                provider: "gemini",
            })?.jsonSchema?.properties,
        ).toMatchObject({ value: { enum: [null] } });
    });

    it("counts a small Anthropic request and a withheld primary schema", () => {
        const quiet = checkToolSchema({
            schema: {
                type: "object",
                properties: { city: { type: "string" } },
            },
            schemas: [{ type: "object", properties: {} }],
            provider: "anthropic",
            io: "output",
            lossy: "drop",
            fineTuned: false,
        });
        expect(quiet?.some((warning) => warning.keyword === "tools")).toBe(
            false,
        );

        const withheld = checkToolSchema({
            schema: { type: "string", minLength: 2 },
            schemas: [{ type: "string" }, { type: "object", properties: {} }],
            provider: "anthropic",
            lossy: "error",
        });
        expect(withheld?.some((warning) => warning.path === "/schemas/0")).toBe(
            true,
        );
        expect(
            withheld?.some((warning) => warning.path.startsWith("/schemas/1/")),
        ).toBe(true);
    });
});

describe("cyclic JavaScript input", () => {
    it("copies a cyclic MCP schema instead of overflowing the stack", () => {
        const cyclic: Record<string, unknown> = { type: "object" };
        cyclic.properties = { self: cyclic };

        const result = toToolSchema({ schema: cyclic, provider: "mcp" });
        const schema = result?.jsonSchema as {
            type: string;
            properties: { self: unknown };
        };

        expect(schema.type).toBe("object");
        expect(schema.properties.self).toBe(schema);
        expect(schema).not.toBe(cyclic);
    });

    it("keeps a cyclic default for Anthropic without throwing", () => {
        const fallback: Record<string, unknown> = { city: "Pune" };
        fallback.again = fallback;

        const result = toToolSchema({
            schema: {
                type: "object",
                properties: { place: { type: "object", default: fallback } },
            },
            provider: "anthropic",
        });
        const place = (
            result?.jsonSchema?.properties as {
                place: { default: Record<string, unknown> };
            }
        ).place;

        expect(place.default.city).toBe("Pune");
        expect(place.default.again).toBe(place.default);
        expect(place.default).not.toBe(fallback);
    });

    it("describes a cyclic default as unknown for Gemini", () => {
        const fallback: Record<string, unknown> = { city: "Pune" };
        fallback.again = fallback;

        const result = toToolSchema({
            schema: {
                type: "object",
                properties: { place: { type: "object", default: fallback } },
            },
            provider: "gemini",
            lossy: "describe",
        });
        const place = (
            result?.jsonSchema?.properties as {
                place: { description?: string };
            }
        ).place;

        expect(place.description).toBe("The default value is unknown.");
    });

    it("copies a self-referencing array inside a kept keyword", () => {
        const values: unknown[] = ["a"];
        values.push(values);

        const result = toToolSchema({
            schema: { type: "object", properties: {}, examples: values },
            provider: "mcp",
        });
        const examples = result?.jsonSchema?.examples as unknown[];

        expect(examples[0]).toBe("a");
        expect(examples[1]).toBe(examples);
        expect(examples).not.toBe(values);
    });

    it("leaves the cyclic input unchanged", () => {
        const cyclic: Record<string, unknown> = { type: "object" };
        cyclic.properties = { self: cyclic };

        toToolSchema({ schema: cyclic, provider: "mcp" });

        expect(Object.keys(cyclic)).toEqual(["type", "properties"]);
        expect((cyclic.properties as { self: unknown }).self).toBe(cyclic);
    });
});

describe("definitions moved into $defs", () => {
    const nodeSchema = {
        type: "object",
        properties: { node: { $ref: "#/definitions/Node" } },
        required: ["node"],
        definitions: { Node: { type: "string" } },
    };

    it.each([{ provider: "openai" as const }, { provider: "gemini" as const }])(
        "retargets #/definitions references for $provider",
        ({ provider }) => {
            const result = toToolSchema({
                schema: nodeSchema,
                provider,
                lossy: "drop",
            });
            const schema = result?.jsonSchema as {
                properties: { node: { $ref?: string } };
                $defs?: Record<string, unknown>;
                definitions?: unknown;
            };

            expect(schema.properties.node.$ref).toBe("#/$defs/Node");
            expect(schema.$defs).toEqual({ Node: { type: "string" } });
            expect(schema.definitions).toBeUndefined();
        },
    );

    it("keeps definitions and the original pointer for Anthropic", () => {
        const result = toToolSchema({
            schema: nodeSchema,
            provider: "anthropic",
            lossy: "drop",
        });
        const schema = result?.jsonSchema as {
            properties: { node: { $ref?: string } };
            definitions?: Record<string, unknown>;
            $defs?: unknown;
        };

        expect(schema.properties.node.$ref).toBe("#/definitions/Node");
        expect(schema.definitions).toEqual({ Node: { type: "string" } });
        expect(schema.$defs).toBeUndefined();
    });

    it("retargets a pointer into a definition and the whole definitions map", () => {
        const result = toToolSchema({
            schema: {
                type: "object",
                properties: {
                    inner: { $ref: "#/definitions/Box/properties/size" },
                    all: { $ref: "#/definitions" },
                },
                required: ["inner", "all"],
                definitions: {
                    Box: {
                        type: "object",
                        properties: { size: { type: "number" } },
                        required: ["size"],
                    },
                },
            },
            provider: "gemini",
            lossy: "drop",
        });
        const properties = result?.jsonSchema?.properties as Record<
            string,
            { $ref?: string }
        >;

        expect(properties.inner?.$ref).toBe("#/$defs/Box/properties/size");
        expect(properties.all?.$ref).toBe("#/$defs");
    });

    it("decodes an escaped definition name before checking for a clash", () => {
        const result = toToolSchema({
            schema: {
                type: "object",
                properties: { node: { $ref: "#/definitions/a~1b" } },
                required: ["node"],
                $defs: { "a/b": { type: "number" } },
                definitions: { "a/b": { type: "string" } },
            },
            provider: "gemini",
            lossy: "drop",
        });
        const node = (
            result?.jsonSchema?.properties as { node: Record<string, unknown> }
        ).node;

        expect(node.$ref).toBeUndefined();
    });

    it("leaves #/definitions references alone when there is no root definitions", () => {
        const result = toToolSchema({
            schema: {
                type: "object",
                properties: { node: { $ref: "#/definitions/Node" } },
                required: ["node"],
            },
            provider: "openai",
            lossy: "drop",
        });
        const node = (
            result?.jsonSchema?.properties as { node: { $ref?: string } }
        ).node;

        expect(node.$ref).toBe("#/definitions/Node");
    });

    it.each([{ provider: "openai" as const }, { provider: "gemini" as const }])(
        "drops a reference to a clashing definitions name with a warning for $provider",
        ({ provider }) => {
            const result = toToolSchema({
                schema: {
                    type: "object",
                    properties: {
                        old: { $ref: "#/definitions/Node" },
                        kept: { $ref: "#/definitions/Extra" },
                        current: { $ref: "#/$defs/Node" },
                    },
                    required: ["old", "kept", "current"],
                    $defs: { Node: { type: "number" } },
                    definitions: {
                        Node: { type: "string" },
                        Extra: { type: "boolean" },
                    },
                },
                provider,
                lossy: "drop",
            });
            const properties = result?.jsonSchema?.properties as Record<
                string,
                { $ref?: string }
            >;

            expect(properties.old?.$ref).toBeUndefined();
            expect(properties.kept?.$ref).toBe("#/$defs/Extra");
            expect(properties.current?.$ref).toBe("#/$defs/Node");
            expect(result?.jsonSchema?.$defs).toEqual({
                Node: { type: "number" },
                Extra: { type: "boolean" },
            });
            expect(result?.warnings).toEqual(
                expect.arrayContaining([
                    expect.objectContaining({
                        path: "/definitions/Node",
                        action: "dropped",
                    }),
                    expect.objectContaining({
                        path: "/properties/old/$ref",
                        keyword: "$ref",
                        action: "dropped",
                    }),
                ]),
            );
        },
    );

    it("withholds the schema in error mode when a clashing reference is dropped", () => {
        const result = toToolSchema({
            schema: {
                type: "object",
                properties: { old: { $ref: "#/definitions/Node" } },
                required: ["old"],
                $defs: { Node: { type: "number" } },
                definitions: { Node: { type: "string" } },
            },
            provider: "openai",
            lossy: "error",
        });

        expect(result?.jsonSchema).toBeUndefined();
    });
});

describe("schema-valued additionalProperties", () => {
    const mapSchema = {
        type: "object",
        description: "Labels",
        properties: { name: { type: "string" } },
        required: ["name"],
        additionalProperties: { type: "string" },
    };
    const sentence =
        "Extra properties are not allowed. The schema they had to match was removed.";

    it("describes the replaced schema in describe mode", () => {
        const result = toToolSchema({
            schema: mapSchema,
            provider: "openai",
            lossy: "describe",
        });

        expect(result?.jsonSchema?.additionalProperties).toBe(false);
        expect(result?.jsonSchema?.description).toBe(`Labels ${sentence}`);
        expect(result?.warnings).toContainEqual({
            path: "/additionalProperties",
            keyword: "additionalProperties",
            provider: "openai",
            action: "described",
            message: sentence,
        });
    });

    it("drops the schema with a warning and leaves the description in drop mode", () => {
        const result = toToolSchema({
            schema: mapSchema,
            provider: "openai",
            lossy: "drop",
        });

        expect(result?.jsonSchema?.additionalProperties).toBe(false);
        expect(result?.jsonSchema?.description).toBe("Labels");
        expect(result?.warnings).toContainEqual(
            expect.objectContaining({
                path: "/additionalProperties",
                action: "dropped",
            }),
        );
    });

    it("withholds the schema in error mode", () => {
        const result = toToolSchema({
            schema: mapSchema,
            provider: "openai",
            lossy: "error",
        });

        expect(result?.jsonSchema).toBeUndefined();
        expect(result?.warnings).toContainEqual(
            expect.objectContaining({ path: "/additionalProperties" }),
        );
    });

    it("sets a missing additionalProperties to false without a sentence", () => {
        const result = toToolSchema({
            schema: {
                type: "object",
                description: "Labels",
                properties: { name: { type: "string" } },
                required: ["name"],
            },
            provider: "openai",
            lossy: "describe",
        });

        expect(result?.jsonSchema?.additionalProperties).toBe(false);
        expect(result?.jsonSchema?.description).toBe("Labels");
        expect(result?.warnings).toContainEqual(
            expect.objectContaining({
                path: "/additionalProperties",
                action: "rewritten",
                message: "Set additionalProperties to false.",
            }),
        );
    });
});

describe("optional properties accept null", () => {
    const openAI = (property: Record<string, unknown>) =>
        toToolSchema({
            schema: { type: "object", properties: { value: property } },
            provider: "openai",
        })?.jsonSchema?.properties as Record<string, unknown>;

    it("adds null to an enum when it widens the type", () => {
        expect(openAI({ type: "string", enum: ["a", "b"] }).value).toEqual({
            type: ["string", "null"],
            enum: ["a", "b", null],
        });
        expect(
            openAI({ type: ["string", "number"], enum: ["a", 1] }).value,
        ).toEqual({
            type: ["string", "number", "null"],
            enum: ["a", 1, null],
        });
    });

    it("turns a typed const into an enum that includes null", () => {
        expect(openAI({ type: "string", const: "x" }).value).toEqual({
            type: ["string", "null"],
            enum: ["x", null],
        });
    });

    it("adds a null branch to a union that sits beside the type", () => {
        // The "enum with titles" pattern: type plus oneOf of consts.
        expect(
            openAI({
                type: "string",
                oneOf: [
                    { const: "a", title: "A" },
                    { const: "b", title: "B" },
                ],
            }).value,
        ).toEqual({
            type: ["string", "null"],
            anyOf: [
                { const: "a", title: "A" },
                { const: "b", title: "B" },
                { type: "null" },
            ],
            description: "Must match exactly one branch.",
        });
    });

    it("does the same for nullable: true", () => {
        expect(
            openAI({ type: "string", enum: ["a"], nullable: true }).value,
        ).toEqual({ type: ["string", "null"], enum: ["a", null] });
    });

    it("leaves a value list that already allows null alone", () => {
        expect(
            openAI({ type: ["string", "null"], enum: ["a", null] }).value,
        ).toEqual({ type: ["string", "null"], enum: ["a", null] });
    });

    it("does not touch a required property", () => {
        const result = toToolSchema({
            schema: {
                type: "object",
                properties: { value: { type: "string", enum: ["a"] } },
                required: ["value"],
            },
            provider: "openai",
        });
        expect(
            (result?.jsonSchema?.properties as Record<string, unknown>).value,
        ).toEqual({ type: "string", enum: ["a"] });
    });
});

describe("annotations", () => {
    const schema = {
        $schema: "https://json-schema.org/draft/2020-12/schema",
        $id: "https://example.test/tool",
        type: "object",
        description: "Tool input",
        deprecated: true,
        examples: [{ city: "Pune" }],
        properties: { city: { type: "string", readOnly: true } },
    };

    it("are dropped without a sentence in describe mode", () => {
        const result = toToolSchema({
            schema,
            provider: "anthropic",
            lossy: "describe",
        });

        expect(result?.jsonSchema?.description).toBe("Tool input");
        const city = (result?.jsonSchema?.properties as Record<string, unknown>)
            .city;
        expect(city).toEqual({ type: "string" });
        expect(
            result?.warnings
                .filter((warning) => warning.action === "dropped")
                .map((warning) => warning.keyword),
        ).toEqual(["$schema", "$id", "deprecated", "examples", "readOnly"]);
    });

    it("never withhold the schema in error mode", () => {
        const result = toToolSchema({
            schema,
            provider: "anthropic",
            lossy: "error",
        });
        expect(result?.jsonSchema).toBeDefined();
    });

    it("still describe a keyword that changes what is accepted", () => {
        const result = toToolSchema({
            schema: { ...schema, minProperties: 1 },
            provider: "anthropic",
            lossy: "describe",
        });
        expect(result?.jsonSchema?.description).toBe(
            "Tool input Must have at least 1 property.",
        );
    });
});

describe("callable Standard JSON Schema", () => {
    // ArkType types are functions that also carry `~standard`.
    function callableSchema(document: Record<string, unknown>): unknown {
        const schema = (): void => undefined;
        Object.defineProperty(schema, "~standard", {
            value: {
                version: 1,
                vendor: "arktype",
                jsonSchema: {
                    input: () => document,
                    output: () => ({ type: "string" }),
                },
            },
        });
        return schema;
    }

    it("is read like an object schema", () => {
        const document = {
            type: "object",
            properties: { name: { type: "string" } },
            required: ["name"],
        };
        expect(
            toToolSchema({
                schema: callableSchema(document),
                provider: "mcp",
            })?.jsonSchema,
        ).toEqual(document);
        expect(
            toToolSchema({
                schema: callableSchema(document),
                provider: "mcp",
                io: "output",
            })?.jsonSchema,
        ).toEqual({ type: "string" });
        expect(
            toTool({
                name: "get_name",
                schema: callableSchema(document),
                provider: "openai",
            })?.tool,
        ).toMatchObject({ type: "function", name: "get_name" });
    });

    it("is not a schema when the function has no Standard JSON Schema", () => {
        expect(
            toToolSchema({ schema: () => undefined, provider: "mcp" }),
        ).toBeUndefined();
    });
});

describe("deeply nested input", () => {
    function nested(levels: number, wrap: (inner: unknown) => unknown) {
        let schema: unknown = { type: "string" };
        for (let level = 0; level < levels; level += 1) {
            schema = wrap(schema);
        }
        return schema as Record<string, unknown>;
    }

    it("returns no schema and a warning instead of overflowing the stack", () => {
        const shapes = [
            (inner: unknown) => ({
                type: "object",
                properties: { child: inner },
            }),
            (inner: unknown) => ({ type: "array", items: inner }),
            (inner: unknown) => ({ anyOf: [inner] }),
        ];
        for (const provider of [
            "openai",
            "anthropic",
            "gemini",
            "mcp",
        ] as const) {
            for (const wrap of shapes) {
                const result = toToolSchema({
                    schema: nested(20_000, wrap),
                    provider,
                });
                expect(result?.jsonSchema).toBeUndefined();
                expect(result?.warnings).toEqual([
                    {
                        path: "",
                        keyword: "schema",
                        provider,
                        action: "warned",
                        message:
                            "The schema nests objects or arrays more than 500 levels deep, so it was not converted.",
                    },
                ]);
            }
        }
    });

    it("still converts a schema 200 levels deep", () => {
        const result = toToolSchema({
            schema: nested(200, (inner) => ({
                type: "object",
                properties: { child: inner },
            })),
            provider: "openai",
        });
        expect(result?.jsonSchema).toBeDefined();
    });

    it("accepts a cyclic input of ordinary depth", () => {
        const schema: Record<string, unknown> = { type: "object" };
        schema.properties = { self: schema };
        const result = toToolSchema({ schema, provider: "mcp" });
        expect(result?.jsonSchema).toBeDefined();
    });
});

describe("checkToolSchema argument errors", () => {
    const schema = { type: "object", properties: {} };

    it("names checkToolSchema, not toToolSchema", () => {
        expect(() =>
            checkToolSchema({ schema, provider: "nope" as never }),
        ).toThrow(/^checkToolSchema: expected "options\.provider"/);
        expect(() => checkToolSchema({ provider: "openai" } as never)).toThrow(
            /^checkToolSchema: expected "options\.schema"/,
        );
    });

    it("reports an undefined entry in schemas as not a schema", () => {
        const warnings = checkToolSchema({
            schema,
            provider: "anthropic",
            schemas: [undefined, null, schema],
        });
        expect(
            warnings?.filter((warning) => warning.keyword === "schema"),
        ).toEqual([
            expect.objectContaining({ path: "/schemas/0" }),
            expect.objectContaining({ path: "/schemas/1" }),
        ]);
    });
});
