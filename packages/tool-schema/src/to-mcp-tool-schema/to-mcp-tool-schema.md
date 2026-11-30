# `toMCPToolSchema`

Copies a schema for an MCP tool and reports a root that is not an object.

## Import

```ts
import { toMCPToolSchema } from "@sgx4u/tool-schema/mcp";
```

## Signature

```ts
function toMCPToolSchema(
    options: ToMCPToolSchemaOptionsType,
): ToolSchemaResultType | undefined;
```

## Parameters

### `schema`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** A Standard JSON Schema object or a plain JSON Schema object.

### `io`

- **Type:** `"input" | "output"`
- **Required:** no
- **Default:** `"input"`
- **Meaning:** Which side of a Standard JSON Schema to copy. The copy itself does not change with `io`. `toMCPTool` uses it to choose `inputSchema` or `outputSchema`.

## Examples

```ts
toMCPToolSchema({
    schema: { type: "object", properties: { city: { type: "string" } } },
});
// { jsonSchema: { type: "object", properties: { city: { type: "string" } } }, warnings: [] }
```

## Edge cases

The returned object is a new copy. Keywords are not rewritten. A root whose `type` is not the string `"object"` is copied unchanged and reported. The MCP tools specification (2026-07-28) says `inputSchema` is a JSON Schema object and tool inputs are objects. A non-schema returns `undefined`. A bad option throws `TypeError`.

## Related

- [`toMCPTool`](../to-mcp-tool/to-mcp-tool.md) places the copy on `inputSchema` or `outputSchema`.
