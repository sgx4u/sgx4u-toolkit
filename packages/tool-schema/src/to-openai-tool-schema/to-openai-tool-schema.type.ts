import type { ToToolSchemaOptionsType } from "../to-tool-schema/to-tool-schema.type.js";

/** `toOpenAIToolSchema` options. The provider is OpenAI. */
export type ToOpenAIToolSchemaOptionsType = Omit<
    ToToolSchemaOptionsType,
    "provider"
>;
