# `toOpenAITool`

Builds an OpenAI function tool from a name and a schema.

## Import

```ts
import { toOpenAITool } from "@sgx4u/tool-schema/openai";
```

## Signature

```ts
function toOpenAITool(
    options: ToOpenAIToolOptionsType,
): ToToolResultType | undefined;
```

## Parameters

### `name`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** 1 to 64 characters of letters, digits, underscores, and dashes. Any other name returns `undefined`.

### `description`

- **Type:** `string`
- **Required:** no
- **Default:** omitted.
- **Meaning:** When the model should call the function.

### `schema`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** Schema converted by `toOpenAIToolSchema`.

### `io`

- **Type:** `"input" | "output"`
- **Required:** no
- **Default:** `"input"`
- **Meaning:** Which side of a Standard JSON Schema to convert.

### `lossy`

- **Type:** `"drop" | "describe" | "error"`
- **Required:** no
- **Default:** `"describe"`
- **Meaning:** How unsupported keywords are reported.

### `fineTuned`

- **Type:** `boolean`
- **Required:** no
- **Default:** `false`
- **Meaning:** Use the smaller fine-tuned keyword set.

### `format`

- **Type:** `"responses" | "chat-completions"`
- **Required:** no
- **Default:** `"responses"`
- **Meaning:** `"responses"` is the flat Responses API tool. `"chat-completions"` nests the fields under `function`. `strict` is always `true`.

## Examples

```ts
toOpenAITool({
    name: "get_weather",
    schema: { type: "object", properties: { city: { type: "string" } } },
    format: "chat-completions",
});
// { tool: { type: "function", function: { name: "get_weather", parameters: { ... }, strict: true } }, warnings: [...] }
```

## Edge cases

An invalid name or a non-schema returns `undefined`. A withheld schema returns `{ tool: undefined, warnings }`. A bad `description` or `format` throws `TypeError`.

## Related

- [`toOpenAIToolSchema`](../to-openai-tool-schema/to-openai-tool-schema.md) returns the schema only.
- [`checkOpenAIToolSchema`](../check-openai-tool-schema/check-openai-tool-schema.md) returns the warnings only.
