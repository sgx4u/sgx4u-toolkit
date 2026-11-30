import type { ToToolOptionsType } from "../to-tool/to-tool.type.js";

/** `toGeminiTool` options. The provider is Gemini. */
export type ToGeminiToolOptionsType = Omit<
    ToToolOptionsType,
    "provider" | "format" | "fineTuned"
>;
