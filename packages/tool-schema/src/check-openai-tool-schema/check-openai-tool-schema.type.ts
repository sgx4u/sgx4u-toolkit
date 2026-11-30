import type { CheckToolSchemaOptionsType } from "../check-tool-schema/check-tool-schema.type.js";

/** `checkOpenAIToolSchema` options. The provider is OpenAI. */
export type CheckOpenAIToolSchemaOptionsType = Omit<
    CheckToolSchemaOptionsType,
    "provider"
>;
