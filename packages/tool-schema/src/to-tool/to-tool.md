# `toTool`

Builds one provider tool definition from a name and a schema.

## Import

```ts
import { toTool } from "@sgx4u/tool-schema";
```

## Signature

```ts
function toTool(options: ToToolOptionsType): ToToolResultType | undefined;
```

## Parameters

### `name`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** Tool name. OpenAI: 1 to 64 characters of letters, digits, underscores, and dashes. Anthropic: the same characters, 1 to 128. Gemini: a letter or underscore, then letters, digits, underscores, dots, colons, or dashes, at most 128. MCP: 1 to 128 characters of letters, digits, underscores, hyphens, or dots. Any other name returns `undefined`.

### `description`

- **Type:** `string`
- **Required:** no
- **Default:** omitted from the tool object.
- **Meaning:** When the model should call the tool. A non-string throws `TypeError`.

### `schema`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The same schema `toToolSchema` accepts.

### `provider`

- **Type:** `"openai" | "anthropic" | "gemini" | "mcp"`
- **Required:** yes
- **Default:**
- **Meaning:** Which tool object to build.

### `io`

- **Type:** `"input" | "output"`
- **Required:** no
- **Default:** `"input"`
- **Meaning:** Which side of a Standard JSON Schema to convert. For MCP, `"output"` emits `outputSchema` instead of `inputSchema`.

### `lossy`

- **Type:** `"drop" | "describe" | "error"`
- **Required:** no
- **Default:** `"describe"`
- **Meaning:** Passed through to the schema conversion.

### `fineTuned`

- **Type:** `boolean`
- **Required:** no
- **Default:** `false`
- **Meaning:** OpenAI fine-tuned keyword set. Ignored for other providers.

### `format`

- **Type:** `"responses" | "chat-completions"`
- **Required:** no
- **Default:** `"responses"` for OpenAI. Omitted for other providers.
- **Meaning:** OpenAI wire shape. `"responses"` is the flat Responses API tool. `"chat-completions"` nests `name`, `description`, `parameters`, and `strict` under `function`, which is the Chat Completions tools shape. A format on another provider throws `TypeError`.

## Examples

```ts
toTool({
    name: "get_weather",
    description: "Weather for a city",
    schema: {
        type: "object",
        properties: { city: { type: "string" } },
        required: ["city"],
    },
    provider: "openai",
});
// {
//   tool: {
//     type: "function",
//     name: "get_weather",
//     description: "Weather for a city",
//     parameters: { type: "object", properties: { city: { type: "string" } }, required: ["city"], additionalProperties: false },
//     strict: true,
//   },
//   warnings: [],
// }
```

## Edge cases

An invalid name returns `undefined` and does not include warnings. A non-schema returns `undefined`. When the schema is withheld, the result is `{ tool: undefined, warnings }`. OpenAI and Anthropic always set `strict` to `true`. Gemini emits `parametersJsonSchema` and not the legacy OpenAPI `parameters` field. A non-object `options`, a missing `schema`, or a bad `description` or `format` throws `TypeError`.

## Related

- [`toToolSchema`](../to-tool-schema/to-tool-schema.md) returns the schema without the tool wrapper.
- [`toOpenAITool`](../to-openai-tool/to-openai-tool.md) is the OpenAI-only entry.
