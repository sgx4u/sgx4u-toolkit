import type { JsonSchemaObjectType } from "../types/json-schema-object.type.js";
import type {
    ToolSchemaIoType,
    ToolSchemaLossyModeType,
    ToolSchemaProviderType,
} from "../types/tool-schema-provider.type.js";
import type { ToolSchemaWarningType } from "../types/tool-schema-warning.type.js";

/** Options for `toToolSchema`. */
export interface ToToolSchemaOptionsType {
    /** Standard JSON Schema object, or a plain JSON Schema object. */
    schema: unknown;

    /** Provider whose rules are applied. */
    provider: ToolSchemaProviderType;

    /**
     * Which side of a Standard JSON Schema to convert.
     *
     * Plain JSON Schema objects ignore this field.
     *
     * @defaultValue "input"
     */
    io?: ToolSchemaIoType;

    /**
     * What to do with a keyword the provider cannot accept.
     *
     * @defaultValue "describe"
     */
    lossy?: ToolSchemaLossyModeType;

    /**
     * Use the smaller OpenAI keyword set for fine-tuned models.
     *
     * Ignored for every provider other than `"openai"`.
     *
     * @defaultValue false
     */
    fineTuned?: boolean;
}

/** Provider schema and the changes made to produce it. */
export interface ToolSchemaResultType {
    /**
     * Schema to send, or `undefined` when it cannot be sent.
     *
     * `"error"` withholds the schema when a keyword would be dropped.
     * OpenAI also withholds a root that is not an object or that uses `anyOf`.
     */
    jsonSchema: JsonSchemaObjectType | undefined;

    /** Lossy changes and provider limits, in encounter order. */
    warnings: ToolSchemaWarningType[];
}
