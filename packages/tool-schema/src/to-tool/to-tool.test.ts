import { describe, expect, it } from "vitest";
import {
    checkToolSchema,
    createToolSchema,
    toTool,
    toToolSchema,
} from "../index.js";

const objectSchema = {
    type: "object",
    properties: { city: { type: "string" } },
    required: ["city"],
};

describe("toTool", () => {
    it("builds an OpenAI Responses tool and a Chat Completions tool", () => {
        const responses = toTool({
            name: "get_weather",
            description: "Weather",
            schema: objectSchema,
            provider: "openai",
        });
        expect(responses?.tool).toMatchObject({
            type: "function",
            name: "get_weather",
            description: "Weather",
            strict: true,
        });
        expect(responses?.tool).not.toHaveProperty("function");

        const chat = toTool({
            name: "get_weather",
            schema: objectSchema,
            provider: "openai",
            format: "chat-completions",
        });
        expect(chat?.tool).toEqual({
            type: "function",
            function: {
                name: "get_weather",
                parameters: expect.objectContaining({
                    additionalProperties: false,
                    required: ["city"],
                }),
                strict: true,
            },
        });
    });

    it("builds Anthropic, Gemini, and MCP tools", () => {
        expect(
            toTool({
                name: "get_weather",
                schema: objectSchema,
                provider: "anthropic",
            })?.tool,
        ).toMatchObject({
            name: "get_weather",
            input_schema: expect.any(Object),
            strict: true,
        });
        expect(
            toTool({
                name: "get_weather",
                schema: objectSchema,
                provider: "gemini",
            })?.tool,
        ).toHaveProperty("parametersJsonSchema");
        expect(
            toTool({
                name: "get.weather",
                schema: objectSchema,
                provider: "mcp",
            })?.tool,
        ).toHaveProperty("inputSchema");
        expect(
            toTool({
                name: "get_weather",
                schema: objectSchema,
                provider: "mcp",
                io: "output",
            })?.tool,
        ).toHaveProperty("outputSchema");
    });

    it("returns undefined for an invalid name or a non-schema", () => {
        expect(
            toTool({
                name: "has space",
                schema: objectSchema,
                provider: "openai",
            }),
        ).toBeUndefined();
        expect(
            toTool({
                name: "9starts",
                schema: objectSchema,
                provider: "gemini",
            }),
        ).toBeUndefined();
        expect(
            toTool({ name: "", schema: objectSchema, provider: "anthropic" }),
        ).toBeUndefined();
        expect(
            toTool({ name: "ok", schema: 1, provider: "mcp" }),
        ).toBeUndefined();
    });

    it("returns no tool when error mode withholds the schema", () => {
        const result = toTool({
            name: "get_weather",
            schema: {
                type: "object",
                properties: { city: { type: "string", minLength: 1 } },
                required: ["city"],
            },
            provider: "anthropic",
            lossy: "error",
        });
        expect(result?.tool).toBeUndefined();
        expect(result?.warnings.length).toBeGreaterThan(0);
    });

    it("throws for a bad description or format", () => {
        expect(() =>
            toTool({
                name: "get_weather",
                description: 1 as never,
                schema: objectSchema,
                provider: "openai",
            }),
        ).toThrow(/description/);
        expect(() =>
            toTool({
                name: "get_weather",
                schema: objectSchema,
                provider: "openai",
                format: "agents" as "responses",
            }),
        ).toThrow(/format/);
        expect(() =>
            toTool({
                name: "get_weather",
                schema: objectSchema,
                provider: "anthropic",
                format: "responses" as never,
            }),
        ).toThrow(/format/);
    });
});

describe("checkToolSchema", () => {
    it("returns the same warnings as toToolSchema", () => {
        const schema = {
            type: "object",
            properties: { city: { type: "string", minLength: 2 } },
        };
        expect(checkToolSchema({ schema, provider: "anthropic" })).toEqual(
            toToolSchema({ schema, provider: "anthropic" })?.warnings,
        );
    });

    it("counts Anthropic limits across several tools", () => {
        const properties: Record<string, unknown> = {};
        for (let index = 0; index < 13; index += 1) {
            properties[`field${index}`] = { type: ["string", "number"] };
        }
        const schema = { type: "object", properties };
        const tools = Array.from({ length: 21 }, () => schema);
        const warnings = checkToolSchema({
            schema: tools[0],
            schemas: tools.slice(1),
            provider: "anthropic",
            lossy: "drop",
        });
        expect(warnings?.some((warning) => warning.keyword === "tools")).toBe(
            true,
        );
        expect(
            warnings?.some(
                (warning) =>
                    warning.keyword === "required" &&
                    warning.message.includes("request"),
            ),
        ).toBe(true);
        expect(
            warnings?.some((warning) => warning.path.startsWith("/schemas/")),
        ).toBe(true);
    });

    it("warns when an extra schema is not a schema and throws when schemas is not an array", () => {
        const warnings = checkToolSchema({
            schema: objectSchema,
            schemas: [1],
            provider: "mcp",
        });
        expect(warnings?.some((warning) => warning.keyword === "schema")).toBe(
            true,
        );
        expect(() =>
            checkToolSchema({
                schema: objectSchema,
                schemas: "nope" as never,
                provider: "mcp",
            }),
        ).toThrow(/schemas/);
    });

    it("returns undefined when the primary schema is not a schema", () => {
        expect(
            checkToolSchema({ schema: null, provider: "openai" }),
        ).toBeUndefined();
    });

    it("warns when Anthropic union parameters exceed the request limit", () => {
        const properties: Record<string, unknown> = {};
        const required: string[] = [];
        for (let index = 0; index < 17; index += 1) {
            const name = `field${index}`;
            properties[name] = { type: ["string", "number"] };
            required.push(name);
        }
        const schema = { type: "object", properties, required };
        const warnings = checkToolSchema({
            schema,
            schemas: [],
            provider: "anthropic",
            lossy: "drop",
        });
        expect(
            warnings?.some(
                (warning) =>
                    warning.keyword === "anyOf" &&
                    warning.message.includes("request"),
            ),
        ).toBe(true);
        expect(warnings?.some((warning) => warning.keyword === "tools")).toBe(
            false,
        );
        expect(
            warnings?.some(
                (warning) =>
                    warning.keyword === "required" &&
                    warning.message.includes("request"),
            ),
        ).toBe(false);
    });
});

describe("createToolSchema", () => {
    it("binds defaults and lets a call override them", () => {
        const tools = createToolSchema({
            provider: "anthropic",
            lossy: "drop",
        });
        const bound = tools.toToolSchema({
            schema: {
                type: "object",
                properties: { city: { type: "string", minLength: 2 } },
            },
        });
        expect(bound?.jsonSchema?.properties).toEqual({
            city: { type: "string" },
        });
        expect(bound?.jsonSchema?.description).toBeUndefined();

        const described = tools.toToolSchema({
            schema: {
                type: "object",
                properties: { city: { type: "string", minLength: 2 } },
            },
            lossy: "describe",
        });
        const city = (
            described?.jsonSchema?.properties as {
                city: { description?: string };
            }
        ).city;
        expect(city.description).toContain("at least 2");

        const other = createToolSchema({ provider: "mcp" });
        expect(
            other.toTool({ name: "get_weather", schema: objectSchema })?.tool,
        ).toHaveProperty("inputSchema");
        expect(
            other.checkToolSchema({ schema: { type: "string" } })?.[0]?.keyword,
        ).toBe("type");
    });

    it("does not share state between instances", () => {
        const first = createToolSchema({
            provider: "openai",
            fineTuned: true,
            lossy: "drop",
        });
        const second = createToolSchema({
            provider: "openai",
            fineTuned: false,
        });
        const schema = {
            type: "object",
            properties: { city: { type: "string", maxLength: 4 } },
            required: ["city"],
        };
        expect(first.toToolSchema({ schema })?.jsonSchema?.properties).toEqual({
            city: { type: "string" },
        });
        expect(
            (
                second.toToolSchema({ schema })?.jsonSchema?.properties as {
                    city: { maxLength?: number };
                }
            ).city.maxLength,
        ).toBe(4);
    });

    it("ignores an explicit undefined option and keeps the bound default", () => {
        const tools = createToolSchema({
            provider: "anthropic",
            lossy: "drop",
        });
        const schema = {
            type: "object",
            properties: { city: { type: "string", minLength: 2 } },
        };
        const kept = tools.toToolSchema({
            schema,
            lossy: undefined,
        } as unknown as Parameters<typeof tools.toToolSchema>[0]);
        expect(kept?.jsonSchema?.properties).toEqual({
            city: { type: "string" },
        });
    });

    it("throws when config is not an object", () => {
        expect(() => createToolSchema(undefined as never)).toThrow(TypeError);
        expect(() =>
            createToolSchema({ provider: "later" as "openai" }),
        ).toThrow(/provider/);
    });
});
