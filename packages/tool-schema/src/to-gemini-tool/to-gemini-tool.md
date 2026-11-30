# `toGeminiTool`

Builds a Gemini function declaration from a name and a schema.

## Import

```ts
import { toGeminiTool } from "@sgx4u/tool-schema/gemini";
```

## Signature

```ts
function toGeminiTool(
    options: ToGeminiToolOptionsType,
): ToToolResultType | undefined;
```

## Parameters

### `name`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** A letter or underscore, then letters, digits, underscores, dots, colons, or dashes, at most 128 characters. Any other name returns `undefined`.

### `description`

- **Type:** `string`
- **Required:** no
- **Default:** omitted.
- **Meaning:** When the model should call the function.

### `schema`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** Schema converted by `toGeminiToolSchema`.

### `io`

- **Type:** `"input" | "output"`
- **Required:** no
- **Default:** `"input"`
- **Meaning:** Which side of a Standard JSON Schema to convert. The tool field is always `parametersJsonSchema`.

### `lossy`

- **Type:** `"drop" | "describe" | "error"`
- **Required:** no
- **Default:** `"describe"`
- **Meaning:** How stripped keywords are reported.

## Examples

```ts
toGeminiTool({
    name: "get_weather",
    schema: { type: "object", properties: { city: { type: "string" } } },
});
// { tool: { name: "get_weather", parametersJsonSchema: { ... } }, warnings: [...] }
```

## Edge cases

The legacy OpenAPI `parameters` field is not emitted. An invalid name or a non-schema returns `undefined`. A withheld schema returns `{ tool: undefined, warnings }`. A bad `description` throws `TypeError`.

## Related

- [`toGeminiToolSchema`](../to-gemini-tool-schema/to-gemini-tool-schema.md) returns the schema only.
