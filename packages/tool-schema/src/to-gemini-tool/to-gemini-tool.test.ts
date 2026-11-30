import { describe, expect, it } from "vitest";
import {
    checkGeminiToolSchema,
    toGeminiTool,
    toGeminiToolSchema,
} from "../gemini.js";

describe("Gemini subpath", () => {
    it("keeps prefixItems and additionalProperties schemas", () => {
        const result = toGeminiToolSchema({
            schema: {
                type: "object",
                properties: {
                    pair: {
                        type: "array",
                        prefixItems: [{ type: "string" }, { type: "number" }],
                        items: { type: "boolean" },
                    },
                },
                required: ["pair"],
                additionalProperties: { type: "string" },
            },
        });
        expect(result?.jsonSchema?.additionalProperties).toEqual({
            type: "string",
        });
        expect(
            (
                result?.jsonSchema?.properties as {
                    pair: { prefixItems?: unknown };
                }
            ).pair.prefixItems,
        ).toEqual([{ type: "string" }, { type: "number" }]);
        expect(
            checkGeminiToolSchema({ schema: { type: "string" } })?.[0]?.keyword,
        ).toBe("type");
    });

    it("warns past ten levels with the Gemini message", () => {
        let schema: Record<string, unknown> = { type: "string" };
        for (let depth = 0; depth < 11; depth += 1) {
            schema = { type: "object", properties: { child: schema } };
        }
        const result = toGeminiToolSchema({ schema });
        expect(
            result?.warnings.find((warning) => warning.keyword === "nesting")
                ?.message,
        ).toContain("INVALID_ARGUMENT");
    });

    it("builds a tool and rejects a name that starts with a digit", () => {
        expect(
            toGeminiTool({
                name: "_lookup",
                schema: { type: "object", properties: {} },
            })?.tool,
        ).toMatchObject({ name: "_lookup" });
        expect(
            toGeminiTool({
                name: "1lookup",
                schema: { type: "object", properties: {} },
            }),
        ).toBeUndefined();
    });
});
