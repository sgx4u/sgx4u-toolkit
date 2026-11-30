import type { ToToolSchemaOptionsType } from "../to-tool-schema/to-tool-schema.type.js";

/** `toGeminiToolSchema` options. The provider is Gemini. */
export type ToGeminiToolSchemaOptionsType = Omit<
    ToToolSchemaOptionsType,
    "provider" | "fineTuned"
>;
