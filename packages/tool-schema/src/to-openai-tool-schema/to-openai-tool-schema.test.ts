import { describe, expect, it } from "vitest";
import {
    checkOpenAIToolSchema,
    rulesCheckedAt,
    toOpenAITool,
    toOpenAIToolSchema,
} from "../openai.js";

describe("OpenAI subpath", () => {
    it("closes objects without importing through the root switch", () => {
        const result = toOpenAIToolSchema({
            schema: {
                type: "object",
                properties: {
                    count: {
                        type: "integer",
                        minimum: 0,
                        exclusiveMaximum: 10,
                    },
                    label: { type: "string", pattern: "^[a-z]+$" },
                },
                required: ["count"],
            },
        });
        expect(result?.jsonSchema?.additionalProperties).toBe(false);
        expect(result?.jsonSchema?.required).toEqual(["count", "label"]);
        expect(checkOpenAIToolSchema({ schema: result?.jsonSchema })).toEqual(
            [],
        );
        expect(rulesCheckedAt).toBe("2026-11-30");
    });

    it("builds a strict tool and rejects a bad name", () => {
        expect(
            toOpenAITool({
                name: "get_weather",
                schema: { type: "object", properties: {} },
            })?.tool,
        ).toMatchObject({
            type: "function",
            strict: true,
            name: "get_weather",
        });
        expect(
            toOpenAITool({
                name: "bad name",
                schema: { type: "object", properties: {} },
            }),
        ).toBeUndefined();
    });

    it("keeps a recursive ref and drops an unsupported type name", () => {
        const result = toOpenAIToolSchema({
            schema: {
                type: "object",
                properties: {
                    child: { $ref: "#" },
                    odd: { type: ["string", "widget"] },
                },
                required: ["child", "odd"],
            },
        });
        expect(
            (result?.jsonSchema?.properties as { child: { $ref: string } })
                .child.$ref,
        ).toBe("#");
        expect(
            (result?.jsonSchema?.properties as { odd: { type: string[] } }).odd
                .type,
        ).toEqual(["string"]);
    });
});
