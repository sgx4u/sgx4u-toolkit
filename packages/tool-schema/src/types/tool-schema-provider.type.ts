/** Provider whose tool or structured-output rules are applied. */
export type ToolSchemaProviderType = "openai" | "anthropic" | "gemini" | "mcp";

/**
 * What to do with a keyword the provider cannot accept.
 *
 * `"drop"` removes it. `"describe"` removes it and appends a plain sentence
 * to `description`. `"error"` returns no schema and still lists the warnings.
 */
export type ToolSchemaLossyModeType = "drop" | "describe" | "error";

/**
 * Which side of a Standard JSON Schema to convert.
 *
 * Plain JSON Schema objects ignore this field.
 */
export type ToolSchemaIoType = "input" | "output";

/**
 * What happened to one keyword.
 *
 * `"warned"` is a limit that left the schema unchanged.
 */
export type ToolSchemaWarningActionType =
    "dropped" | "described" | "rewritten" | "warned";
