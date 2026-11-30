import { describe, expect, it } from "vitest";
import { checkMCPToolSchema, toMCPTool, toMCPToolSchema } from "../mcp.js";

describe("MCP subpath", () => {
    it("copies the schema and warns for a non-object root", () => {
        const schema = {
            type: "object",
            properties: { city: { type: "string" } },
        };
        expect(toMCPToolSchema({ schema })?.jsonSchema).toEqual(schema);
        expect(toMCPToolSchema({ schema })?.warnings).toEqual([]);
        expect(checkMCPToolSchema({ schema: { type: "array" } })).toEqual([
            expect.objectContaining({ keyword: "type", action: "warned" }),
        ]);
    });

    it("emits inputSchema or outputSchema", () => {
        const schema = { type: "object", properties: {} };
        expect(toMCPTool({ name: "get_weather", schema })?.tool).toHaveProperty(
            "inputSchema",
        );
        expect(
            toMCPTool({ name: "get_weather", schema, io: "output" })?.tool,
        ).toHaveProperty("outputSchema");
        expect(toMCPTool({ name: "bad name", schema })).toBeUndefined();
    });

    it("omits a function property while copying the rest", () => {
        const schema = {
            type: "object",
            properties: { city: { type: "string" } },
            note: () => "nope",
        };
        const result = toMCPToolSchema({ schema });
        expect(result?.jsonSchema).not.toHaveProperty("note");
        expect(result?.jsonSchema?.properties).toEqual({
            city: { type: "string" },
        });
    });
});
