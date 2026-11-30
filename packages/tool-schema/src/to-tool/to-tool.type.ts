import type { JsonSchemaObjectType } from "../types/json-schema-object.type.js";
import type {
    ToolSchemaIoType,
    ToolSchemaLossyModeType,
    ToolSchemaProviderType,
} from "../types/tool-schema-provider.type.js";
import type { ToolSchemaWarningType } from "../types/tool-schema-warning.type.js";

/**
 * OpenAI tool wire shape.
 *
 * `"responses"` is the Responses API flat tool. `"chat-completions"` nests
 * the same fields under `function`.
 */
export type OpenAIToolFormatType = "responses" | "chat-completions";

/** OpenAI Responses API function tool. */
export interface OpenAIResponsesToolType {
    /** Tool kind. Always `"function"` for this helper. */
    type: "function";
    /** Function name sent to the model. */
    name: string;
    /** When the model should call the function. Omitted when not provided. */
    description?: string;
    /** Strict JSON Schema for the arguments. */
    parameters: JsonSchemaObjectType;
    /** Strict mode. Always `true` because the schema was made strict. */
    strict: true;
}

/**
 * OpenAI Chat Completions function tool.
 *
 * Confirmed against the Chat Completions create reference: `strict` sits
 * inside `function`, beside `name`, `description`, and `parameters`.
 */
export interface OpenAIChatCompletionsToolType {
    /** Tool kind. Always `"function"`. */
    type: "function";
    /** Nested function definition required by Chat Completions. */
    function: {
        /** Function name sent to the model. */
        name: string;
        /** When the model should call the function. Omitted when not provided. */
        description?: string;
        /** Strict JSON Schema for the arguments. */
        parameters: JsonSchemaObjectType;
        /** Strict mode. Always `true`. */
        strict: true;
    };
}

/** Anthropic strict tool definition. */
export interface AnthropicToolType {
    /** Tool name sent to the model. */
    name: string;
    /** When the model should call the tool. Omitted when not provided. */
    description?: string;
    /** Strict JSON Schema for the tool input. */
    input_schema: JsonSchemaObjectType;
    /** Strict tool use. Always `true`. */
    strict: true;
}

/**
 * Gemini function declaration.
 *
 * `parametersJsonSchema` is JSON Schema. It is mutually exclusive with the
 * legacy OpenAPI `parameters` field, which this helper does not emit.
 */
export interface GeminiToolType {
    /** Function name sent to the model. */
    name: string;
    /** When the model should call the function. Omitted when not provided. */
    description?: string;
    /** JSON Schema for the function arguments. */
    parametersJsonSchema: JsonSchemaObjectType;
}

/** MCP tool whose schema describes the input. */
export interface MCPInputToolType {
    /** Tool name. */
    name: string;
    /** What the tool does. Omitted when not provided. */
    description?: string;
    /** JSON Schema for the tool arguments. The root should be an object. */
    inputSchema: JsonSchemaObjectType;
}

/** MCP tool whose schema describes the structured output. */
export interface MCPOutputToolType {
    /** Tool name. */
    name: string;
    /** What the tool does. Omitted when not provided. */
    description?: string;
    /** JSON Schema for the structured tool result. */
    outputSchema: JsonSchemaObjectType;
}

/** One provider tool object. */
export type ToolDefinitionType =
    | OpenAIResponsesToolType
    | OpenAIChatCompletionsToolType
    | AnthropicToolType
    | GeminiToolType
    | MCPInputToolType
    | MCPOutputToolType;

/** Options for `toTool`. */
export interface ToToolOptionsType {
    /** Tool name. An invalid name makes `toTool` return `undefined`. */
    name: unknown;

    /**
     * When the model should call the tool.
     *
     * Omitted from the tool object when this field is omitted.
     *
     * @defaultValue undefined
     */
    description?: string;

    /** Standard JSON Schema object, or a plain JSON Schema object. */
    schema: unknown;

    /** Provider whose tool object and schema rules are used. */
    provider: ToolSchemaProviderType;

    /**
     * Which side of a Standard JSON Schema to convert.
     *
     * For MCP, `"output"` emits `outputSchema` instead of `inputSchema`.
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
     * @defaultValue false
     */
    fineTuned?: boolean;

    /**
     * OpenAI wire shape.
     *
     * `"responses"` is the flat Responses API tool. `"chat-completions"`
     * nests the fields under `function`.
     *
     * @defaultValue "responses"
     */
    format?: OpenAIToolFormatType;
}

/** A provider tool, or `undefined` when the schema cannot be sent. */
export interface ToToolResultType {
    /**
     * Tool object to send, or `undefined` when the schema was withheld.
     *
     * An invalid `name` does not produce this object: `toTool` returns
     * `undefined` instead.
     */
    tool: ToolDefinitionType | undefined;

    /** Warnings from the schema conversion. */
    warnings: ToolSchemaWarningType[];
}
