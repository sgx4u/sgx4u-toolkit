import type {
    ToolSchemaProviderType,
    ToolSchemaWarningActionType,
} from "./tool-schema-provider.type.js";

/** One lossy change or provider limit found while converting a schema. */
export interface ToolSchemaWarningType {
    /** JSON Pointer to the keyword, or `""` for the whole schema. */
    path: string;
    /** JSON Schema keyword, or a limit name such as `"nesting"`. */
    keyword: string;
    /** Provider whose rule produced the warning. */
    provider: ToolSchemaProviderType;
    /** Whether the keyword was removed, explained, rewritten, or only reported. */
    action: ToolSchemaWarningActionType;
    /** What the caller should know, in plain words. */
    message: string;
}
