import type { ToToolSchemaOptionsType } from "../to-tool-schema/to-tool-schema.type.js";

/** `toMCPToolSchema` options. The provider is MCP. */
export type ToMCPToolSchemaOptionsType = Omit<
    ToToolSchemaOptionsType,
    "provider" | "fineTuned" | "lossy"
>;
