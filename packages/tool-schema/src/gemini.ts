/**
 * Gemini JSON Schema for function calling and structured output.
 *
 * Import this entry when the application does not need the other providers.
 */
export { checkGeminiToolSchema } from "./check-gemini-tool-schema/check-gemini-tool-schema.js";
export type { CheckGeminiToolSchemaOptionsType } from "./check-gemini-tool-schema/check-gemini-tool-schema.type.js";
export { rulesCheckedAt } from "./constants/rules-checked-at.constants.js";
export { toGeminiTool } from "./to-gemini-tool/to-gemini-tool.js";
export type { ToGeminiToolOptionsType } from "./to-gemini-tool/to-gemini-tool.type.js";
export { toGeminiToolSchema } from "./to-gemini-tool-schema/to-gemini-tool-schema.js";
export type { ToGeminiToolSchemaOptionsType } from "./to-gemini-tool-schema/to-gemini-tool-schema.type.js";
export type {
    GeminiToolType,
    ToToolResultType,
} from "./to-tool/to-tool.type.js";
export type { ToolSchemaResultType } from "./to-tool-schema/to-tool-schema.type.js";
export type { ToolSchemaWarningType } from "./types/tool-schema-warning.type.js";
