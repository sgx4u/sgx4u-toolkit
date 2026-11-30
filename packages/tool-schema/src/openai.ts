/**
 * OpenAI strict tools and structured output.
 *
 * Import this entry when the application does not need Anthropic, Gemini,
 * or MCP rules.
 */
export { checkOpenAIToolSchema } from "./check-openai-tool-schema/check-openai-tool-schema.js";
export type { CheckOpenAIToolSchemaOptionsType } from "./check-openai-tool-schema/check-openai-tool-schema.type.js";
export { rulesCheckedAt } from "./constants/rules-checked-at.constants.js";
export { toOpenAITool } from "./to-openai-tool/to-openai-tool.js";
export type { ToOpenAIToolOptionsType } from "./to-openai-tool/to-openai-tool.type.js";
export { toOpenAIToolSchema } from "./to-openai-tool-schema/to-openai-tool-schema.js";
export type { ToOpenAIToolSchemaOptionsType } from "./to-openai-tool-schema/to-openai-tool-schema.type.js";
export type {
    OpenAIChatCompletionsToolType,
    OpenAIResponsesToolType,
    OpenAIToolFormatType,
    ToToolResultType,
} from "./to-tool/to-tool.type.js";
export type { ToolSchemaResultType } from "./to-tool-schema/to-tool-schema.type.js";
export type { ToolSchemaWarningType } from "./types/tool-schema-warning.type.js";
