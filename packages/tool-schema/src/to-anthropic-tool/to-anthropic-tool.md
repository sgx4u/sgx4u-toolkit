# `toAnthropicTool`

Builds an Anthropic strict tool from a name and a schema.

## Import

```ts
import { toAnthropicTool } from "@sgx4u/tool-schema/anthropic";
```

## Signature

```ts
function toAnthropicTool(
    options: ToAnthropicToolOptionsType,
): ToToolResultType | undefined;
```

## Parameters

### `name`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** 1 to 128 characters of letters, digits, underscores, and dashes. Any other name returns `undefined`.

### `description`

- **Type:** `string`
- **Required:** no
- **Default:** omitted.
- **Meaning:** When the model should call the tool.

### `schema`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** Schema converted by `toAnthropicToolSchema`.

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

## Examples

```ts
toAnthropicTool({
    name: "get_weather",
    schema: { type: "object", properties: { city: { type: "string" } } },
});
// { tool: { name: "get_weather", input_schema: { ... }, strict: true }, warnings: [...] }
```

## Edge cases

The tool is `{ name, description, input_schema, strict: true }`. An invalid name or a non-schema returns `undefined`. A withheld schema returns `{ tool: undefined, warnings }`. A bad `description` throws `TypeError`.

## Related

- [`toAnthropicToolSchema`](../to-anthropic-tool-schema/to-anthropic-tool-schema.md) returns the schema only.
