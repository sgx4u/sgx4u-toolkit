import type { ToToolOptionsType } from "../to-tool/to-tool.type.js";

/** `toAnthropicTool` options. The provider is Anthropic. */
export type ToAnthropicToolOptionsType = Omit<
    ToToolOptionsType,
    "provider" | "format" | "fineTuned"
>;
