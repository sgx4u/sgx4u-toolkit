import { describe, expect, it } from "vitest";
import {
    checkAnthropicToolSchema,
    toAnthropicTool,
    toAnthropicToolSchema,
} from "../anthropic.js";

describe("Anthropic subpath", () => {
    it("keeps a safe pattern and minItems of 0 or 1", () => {
        const result = toAnthropicToolSchema({
            schema: {
                type: "object",
                properties: {
                    code: { type: "string", pattern: "^[A-Z]{2}$" },
                    tags: {
                        type: "array",
                        minItems: 1,
                        items: { type: "string" },
                    },
                    empty: {
                        type: "array",
                        minItems: 0,
                        items: { type: "string" },
                    },
                },
                required: ["code", "tags", "empty"],
                additionalProperties: false,
            },
        });
        expect(result?.warnings).toEqual([]);
        expect(
            checkAnthropicToolSchema({ schema: result?.jsonSchema }),
        ).toEqual([]);
    });

    it("drops a conflicting allOf and a complex enum", () => {
        const result = toAnthropicToolSchema({
            schema: {
                type: "object",
                properties: {
                    kind: { enum: ["a", { nested: true }] },
                    flag: { const: { on: true } },
                },
                required: ["kind", "flag"],
                allOf: [{ type: "object" }, { type: "string" }],
            },
            lossy: "drop",
        });
        expect(result?.jsonSchema?.allOf).toBeUndefined();
        const properties = result?.jsonSchema?.properties as {
            kind: { enum?: unknown };
            flag: { const?: unknown };
        };
        expect(properties.kind.enum).toBeUndefined();
        expect(properties.flag.const).toBeUndefined();
    });

    it("builds a tool and rejects a name that is too long", () => {
        expect(
            toAnthropicTool({
                name: "get_weather",
                description: "Weather",
                schema: { type: "object", properties: {} },
            })?.tool,
        ).toMatchObject({ strict: true, description: "Weather" });
        expect(
            toAnthropicTool({
                name: "a".repeat(129),
                schema: { type: "object", properties: {} },
            }),
        ).toBeUndefined();
    });

    it("allows a word boundary written as a backspace inside a class", () => {
        const result = toAnthropicToolSchema({
            schema: {
                type: "object",
                properties: { token: { type: "string", pattern: "[\\b]" } },
                required: ["token"],
            },
        });
        expect(
            (result?.jsonSchema?.properties as { token: { pattern?: string } })
                .token.pattern,
        ).toBe("[\\b]");
    });
});
