# `toMCPTool`

Builds an MCP tool from a name and a schema.

## Import

```ts
import { toMCPTool } from "@sgx4u/tool-schema/mcp";
```

## Signature

```ts
function toMCPTool(options: ToMCPToolOptionsType): ToToolResultType | undefined;
```

## Parameters

### `name`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** 1 to 128 characters of letters, digits, underscores, hyphens, or dots. The 2026-07-28 tools page says a name SHOULD use that set. Any other name returns `undefined`.

### `description`

- **Type:** `string`
- **Required:** no
- **Default:** omitted.
- **Meaning:** What the tool does.

### `schema`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** Schema copied by `toMCPToolSchema`.

### `io`

- **Type:** `"input" | "output"`
- **Required:** no
- **Default:** `"input"`
- **Meaning:** `"input"` emits `inputSchema`. `"output"` emits `outputSchema`.

## Examples

```ts
toMCPTool({
    name: "get_weather",
    schema: { type: "object", properties: { city: { type: "string" } } },
});
// { tool: { name: "get_weather", inputSchema: { type: "object", properties: { city: { type: "string" } } } }, warnings: [] }
```

## Edge cases

An invalid name or a non-schema returns `undefined`. A bad `description` throws `TypeError`.

## Related

- [`toMCPToolSchema`](../to-mcp-tool-schema/to-mcp-tool-schema.md) returns the copy only.
