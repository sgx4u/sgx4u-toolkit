# `checkMCPToolSchema`

Lists the warnings `toMCPToolSchema` would produce for the same schema.

## Import

```ts
import { checkMCPToolSchema } from "@sgx4u/tool-schema/mcp";
```

## Signature

```ts
function checkMCPToolSchema(
    options: CheckMCPToolSchemaOptionsType,
): ToolSchemaWarningType[] | undefined;
```

## Parameters

### `schema`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The schema to inspect.

### `io`

- **Type:** `"input" | "output"`
- **Required:** no
- **Default:** `"input"`
- **Meaning:** Which side of a Standard JSON Schema to read. The warning does not depend on it for a plain JSON Schema object.

## Examples

```ts
checkMCPToolSchema({ schema: { type: "string" } });
// [{ path: "", keyword: "type", provider: "mcp", action: "warned", message: "The root type is not \"object\". ..." }]
```

## Edge cases

Returns `undefined` when `schema` is not a schema. An object root returns an empty array. A bad option throws `TypeError`.

## Related

- [`toMCPToolSchema`](../to-mcp-tool-schema/to-mcp-tool-schema.md) returns the copy as well.
