import type { ToToolOptionsType } from "../to-tool/to-tool.type.js";

/** `toMCPTool` options. The provider is MCP. */
export type ToMCPToolOptionsType = Omit<
    ToToolOptionsType,
    "provider" | "format" | "fineTuned" | "lossy"
>;
