import type { ProviderRulesType } from "../types/provider-rules.type.js";
import { createProviderRules } from "../utils/create-provider-rules.util.js";

/**
 * MCP tool `inputSchema` and `outputSchema`.
 *
 * Checked 2026-11-30.
 * https://modelcontextprotocol.io/specification/2026-07-28/server/tools
 *
 * Both fields are JSON Schema objects. The dialect defaults to 2020-12 when
 * `$schema` is absent. `inputSchema` must be a JSON object. A root whose
 * `type` is not `"object"` is copied unchanged and reported. The tool name
 * should be 1 to 128 characters of letters, digits, underscore, hyphen, or
 * dot.
 */
export const mcpRules: ProviderRulesType = createProviderRules({
    provider: "mcp",
    passThrough: true,
    warnWhenRootIsNotObject: true,
});

/**
 * MCP tool names from the 2026-07-28 tools page.
 *
 * The specification says these characters and the length SHOULD hold. This
 * package treats a name outside that set as invalid.
 */
export const mcpToolNamePattern: RegExp = /^[A-Za-z0-9_.-]{1,128}$/;

/** Whether `name` matches the MCP tool name guidance from the tools page. */
export function isMCPToolName(name: unknown): name is string {
    return typeof name === "string" && mcpToolNamePattern.test(name);
}
