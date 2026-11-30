import type { ToToolResultType } from "../to-tool/to-tool.type.js";
import type { ToolSchemaWarningType } from "../types/tool-schema-warning.type.js";
import type { JsonSchemaObjectType } from "../types/json-schema-object.type.js";
import type { ToolSchemaIoType } from "../types/tool-schema-provider.type.js";
import type { ToolSchemaProviderType } from "../types/tool-schema-provider.type.js";
import type {
    AnthropicToolType,
    GeminiToolType,
    MCPInputToolType,
    MCPOutputToolType,
    OpenAIChatCompletionsToolType,
    OpenAIResponsesToolType,
    OpenAIToolFormatType,
    ToolDefinitionType,
} from "../to-tool/to-tool.type.js";

/**
 * Wraps a conversion in a tool result.
 *
 * A missing schema returns `undefined`. A withheld schema returns
 * `{ tool: undefined, warnings }` so the caller still sees why.
 */
export function toolResultFromSchema(
    converted:
        | {
              jsonSchema: JsonSchemaObjectType | undefined;
              warnings: ToolSchemaWarningType[];
          }
        | undefined,
    build: (schema: JsonSchemaObjectType) => ToolDefinitionType,
): ToToolResultType | undefined {
    if (converted === undefined) return undefined;
    if (converted.jsonSchema === undefined) {
        return { tool: undefined, warnings: converted.warnings };
    }
    return {
        tool: build(converted.jsonSchema),
        warnings: converted.warnings,
    };
}

/**
 * Builds the provider tool object around an already converted schema.
 *
 * `description` is omitted when it was not provided. OpenAI always sets
 * `strict` to true. Gemini uses `parametersJsonSchema` and not the legacy
 * OpenAPI `parameters` field.
 */
export function buildToolDefinition(input: {
    provider: ToolSchemaProviderType;
    name: string;
    description: string | undefined;
    schema: JsonSchemaObjectType;
    io: ToolSchemaIoType;
    format: OpenAIToolFormatType | undefined;
}): ToolDefinitionType {
    if (input.provider === "openai") {
        return input.format === "chat-completions"
            ? openAIChatCompletionsTool(
                  input.name,
                  input.description,
                  input.schema,
              )
            : openAIResponsesTool(input.name, input.description, input.schema);
    }
    if (input.provider === "anthropic") {
        return anthropicTool(input.name, input.description, input.schema);
    }
    if (input.provider === "gemini") {
        return geminiTool(input.name, input.description, input.schema);
    }
    return input.io === "output"
        ? mcpOutputTool(input.name, input.description, input.schema)
        : mcpInputTool(input.name, input.description, input.schema);
}

function openAIResponsesTool(
    name: string,
    description: string | undefined,
    parameters: JsonSchemaObjectType,
): OpenAIResponsesToolType {
    const tool: OpenAIResponsesToolType = {
        type: "function",
        name,
        parameters,
        strict: true,
    };
    if (description !== undefined) tool.description = description;
    return tool;
}

function openAIChatCompletionsTool(
    name: string,
    description: string | undefined,
    parameters: JsonSchemaObjectType,
): OpenAIChatCompletionsToolType {
    const functionDefinition: OpenAIChatCompletionsToolType["function"] = {
        name,
        parameters,
        strict: true,
    };
    if (description !== undefined) functionDefinition.description = description;
    return {
        type: "function",
        function: functionDefinition,
    };
}

function anthropicTool(
    name: string,
    description: string | undefined,
    inputSchema: JsonSchemaObjectType,
): AnthropicToolType {
    const tool: AnthropicToolType = {
        name,
        input_schema: inputSchema,
        strict: true,
    };
    if (description !== undefined) tool.description = description;
    return tool;
}

function geminiTool(
    name: string,
    description: string | undefined,
    parametersJsonSchema: JsonSchemaObjectType,
): GeminiToolType {
    const tool: GeminiToolType = {
        name,
        parametersJsonSchema,
    };
    if (description !== undefined) tool.description = description;
    return tool;
}

function mcpInputTool(
    name: string,
    description: string | undefined,
    inputSchema: JsonSchemaObjectType,
): MCPInputToolType {
    const tool: MCPInputToolType = {
        name,
        inputSchema,
    };
    if (description !== undefined) tool.description = description;
    return tool;
}

function mcpOutputTool(
    name: string,
    description: string | undefined,
    outputSchema: JsonSchemaObjectType,
): MCPOutputToolType {
    const tool: MCPOutputToolType = {
        name,
        outputSchema,
    };
    if (description !== undefined) tool.description = description;
    return tool;
}
