import type { ToToolOptionsType } from "../to-tool/to-tool.type.js";

/** `toOpenAITool` options. The provider is OpenAI. */
export type ToOpenAIToolOptionsType = Omit<ToToolOptionsType, "provider">;
