# Function reference

Every export of `@sgx4u/tool-schema`. Guides for each function are linked from the [package README](./README.md).

A function that takes several named values takes one flat object. `rulesCheckedAt` is a constant.

Provider-specific functions are exported from `@sgx4u/tool-schema/openai`, `/anthropic`, `/gemini`, and `/mcp`. The root entry exports the provider switch.

## Conversion

| Function                   | Parameters                                                                                                                                                                                           | Returns                                | Description                                                                       |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- | --------------------------------------------------------------------------------- |
| `toToolSchema`             | `{ schema: unknown, provider: "openai" \| "anthropic" \| "gemini" \| "mcp", io?: "input" \| "output" = "input", lossy?: "drop" \| "describe" \| "error" = "describe", fineTuned?: boolean = false }` | `ToolSchemaResultType \| undefined`    | Turns a schema into a provider-correct JSON Schema and lists every lossy change.  |
| `checkToolSchema`          | `{ schema, provider, io? = "input", lossy? = "describe", fineTuned? = false, schemas?: readonly unknown[] }`                                                                                         | `ToolSchemaWarningType[] \| undefined` | Lists the warnings `toToolSchema` would produce for the same schema.              |
| `toOpenAIToolSchema`       | `{ schema, io? = "input", lossy? = "describe", fineTuned? = false }`                                                                                                                                 | `ToolSchemaResultType \| undefined`    | Turns a schema into an OpenAI strict JSON Schema and lists every lossy change.    |
| `checkOpenAIToolSchema`    | `{ schema, io? = "input", lossy? = "describe", fineTuned? = false }`                                                                                                                                 | `ToolSchemaWarningType[] \| undefined` | Lists the warnings `toOpenAIToolSchema` would produce for the same schema.        |
| `toAnthropicToolSchema`    | `{ schema, io? = "input", lossy? = "describe" }`                                                                                                                                                     | `ToolSchemaResultType \| undefined`    | Turns a schema into an Anthropic strict JSON Schema and lists every lossy change. |
| `checkAnthropicToolSchema` | `{ schema, io? = "input", lossy? = "describe" }`                                                                                                                                                     | `ToolSchemaWarningType[] \| undefined` | Lists the warnings `toAnthropicToolSchema` would produce for the same schema.     |
| `toGeminiToolSchema`       | `{ schema, io? = "input", lossy? = "describe" }`                                                                                                                                                     | `ToolSchemaResultType \| undefined`    | Turns a schema into Gemini JSON Schema and lists every lossy change.              |
| `checkGeminiToolSchema`    | `{ schema, io? = "input", lossy? = "describe" }`                                                                                                                                                     | `ToolSchemaWarningType[] \| undefined` | Lists the warnings `toGeminiToolSchema` would produce for the same schema.        |
| `toMCPToolSchema`          | `{ schema, io? = "input" }`                                                                                                                                                                          | `ToolSchemaResultType \| undefined`    | Copies a schema for an MCP tool and reports a root that is not an object.         |
| `checkMCPToolSchema`       | `{ schema, io? = "input" }`                                                                                                                                                                          | `ToolSchemaWarningType[] \| undefined` | Lists the warnings `toMCPToolSchema` would produce for the same schema.           |

`ToolSchemaResultType` is `{ jsonSchema: JsonSchemaObjectType | undefined, warnings: ToolSchemaWarningType[] }`.

`ToolSchemaWarningType` is `{ path: string, keyword: string, provider, action: "dropped" | "described" | "rewritten" | "warned", message: string }`. `path` is an RFC 6901 JSON Pointer. `""` is the whole schema.

## Tools

| Function          | Parameters                                                                                                                                                                    | Returns                         | Description                                                    |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- | -------------------------------------------------------------- |
| `toTool`          | `{ name: unknown, description?: string, schema, provider, io? = "input", lossy? = "describe", fineTuned? = false, format?: "responses" \| "chat-completions" = "responses" }` | `ToToolResultType \| undefined` | Builds one provider tool definition from a name and a schema.  |
| `toOpenAITool`    | `{ name, description?, schema, io? = "input", lossy? = "describe", fineTuned? = false, format? = "responses" }`                                                               | `ToToolResultType \| undefined` | Builds an OpenAI function tool from a name and a schema.       |
| `toAnthropicTool` | `{ name, description?, schema, io? = "input", lossy? = "describe" }`                                                                                                          | `ToToolResultType \| undefined` | Builds an Anthropic strict tool from a name and a schema.      |
| `toGeminiTool`    | `{ name, description?, schema, io? = "input", lossy? = "describe" }`                                                                                                          | `ToToolResultType \| undefined` | Builds a Gemini function declaration from a name and a schema. |
| `toMCPTool`       | `{ name, description?, schema, io? = "input" }`                                                                                                                               | `ToToolResultType \| undefined` | Builds an MCP tool from a name and a schema.                   |

`ToToolResultType` is `{ tool: ToolDefinitionType | undefined, warnings: ToolSchemaWarningType[] }`.

OpenAI `"responses"` is `{ type: "function", name, description?, parameters, strict: true }`. `"chat-completions"` nests those fields under `function`. Anthropic is `{ name, description?, input_schema, strict: true }`. Gemini is `{ name, description?, parametersJsonSchema }`. MCP `"input"` is `{ name, description?, inputSchema }`. MCP `"output"` is `{ name, description?, outputSchema }`.

## Factory

```ts
function createToolSchema(
    options: CreateToolSchemaOptionsType,
): ToolSchemaInstanceType;
```

Returns tool schema helpers with provider, lossy mode, and io bound as defaults.

### `provider`

- **Type:** `"openai" | "anthropic" | "gemini" | "mcp"`
- **Default:** required

### `lossy`

- **Type:** `"drop" | "describe" | "error"`
- **Default:** `"describe"`

### `io`

- **Type:** `"input" | "output"`
- **Default:** `"input"`

### `fineTuned`

- **Type:** `boolean`
- **Default:** `false`

The instance has `toToolSchema`, `toTool`, and `checkToolSchema`. A defined `lossy`, `io`, or `fineTuned` on a later call replaces the stored default. An omitted field, or one set to `undefined`, keeps the stored default. `provider` stays bound. Instances do not share mutable state.

## Constant

| Name             | Type     | Description                                                        |
| ---------------- | -------- | ------------------------------------------------------------------ |
| `rulesCheckedAt` | `string` | ISO date the provider rule tables were last checked. `2026-11-30`. |

Each provider subpath also exports `rulesCheckedAt`.
