import type { CheckToolSchemaOptionsType } from "../check-tool-schema/check-tool-schema.type.js";
import type { ToolSchemaWarningType } from "../types/tool-schema-warning.type.js";
import type {
    ToolSchemaIoType,
    ToolSchemaLossyModeType,
    ToolSchemaProviderType,
} from "../types/tool-schema-provider.type.js";
import type {
    ToolSchemaResultType,
    ToToolSchemaOptionsType,
} from "../to-tool-schema/to-tool-schema.type.js";
import type {
    ToToolOptionsType,
    ToToolResultType,
} from "../to-tool/to-tool.type.js";

/** Defaults bound by `createToolSchema`. */
export interface CreateToolSchemaOptionsType {
    /** Provider used when a call does not need to repeat it. */
    provider: ToolSchemaProviderType;

    /**
     * Lossy mode used when a call omits `lossy`.
     *
     * @defaultValue "describe"
     */
    lossy?: ToolSchemaLossyModeType;

    /**
     * Standard JSON Schema side used when a call omits `io`.
     *
     * @defaultValue "input"
     */
    io?: ToolSchemaIoType;

    /**
     * OpenAI fine-tuned keyword set, used when a call omits `fineTuned`.
     *
     * @defaultValue false
     */
    fineTuned?: boolean;
}

/** `toToolSchema` options with the bound provider omitted. */
export type BoundToToolSchemaOptionsType = Omit<
    ToToolSchemaOptionsType,
    "provider"
>;

/** `toTool` options with the bound provider omitted. */
export type BoundToToolOptionsType = Omit<ToToolOptionsType, "provider">;

/** `checkToolSchema` options with the bound provider omitted. */
export type BoundCheckToolSchemaOptionsType = Omit<
    CheckToolSchemaOptionsType,
    "provider"
>;

/**
 * Tool schema helpers with one provider and its defaults already applied.
 *
 * Calls may still pass `lossy`, `io`, and `fineTuned` to override the
 * stored values for that call. Instances do not share mutable state.
 */
export interface ToolSchemaInstanceType {
    /** Converts one schema with the bound defaults. */
    toToolSchema: (
        options: BoundToToolSchemaOptionsType,
    ) => ToolSchemaResultType | undefined;

    /** Builds one tool with the bound defaults. */
    toTool: (options: BoundToToolOptionsType) => ToToolResultType | undefined;

    /** Lists warnings with the bound defaults. */
    checkToolSchema: (
        options: BoundCheckToolSchemaOptionsType,
    ) => ToolSchemaWarningType[] | undefined;
}
