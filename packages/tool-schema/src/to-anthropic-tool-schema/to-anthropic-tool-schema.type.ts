import type { ToToolSchemaOptionsType } from "../to-tool-schema/to-tool-schema.type.js";

/** `toAnthropicToolSchema` options. The provider is Anthropic. */
export type ToAnthropicToolSchemaOptionsType = Omit<
    ToToolSchemaOptionsType,
    "provider" | "fineTuned"
>;
