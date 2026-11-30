# `checkAnthropicToolSchema`

Lists the warnings `toAnthropicToolSchema` would produce for the same schema.

## Import

```ts
import { checkAnthropicToolSchema } from "@sgx4u/tool-schema/anthropic";
```

## Signature

```ts
function checkAnthropicToolSchema(
    options: CheckAnthropicToolSchemaOptionsType,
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
- **Meaning:** Which side of a Standard JSON Schema to read.

### `lossy`

- **Type:** `"drop" | "describe" | "error"`
- **Required:** no
- **Default:** `"describe"`
- **Meaning:** Same lossy mode as `toAnthropicToolSchema`. The schema is discarded.

## Examples

```ts
checkAnthropicToolSchema({
    schema: {
        type: "object",
        properties: { city: { type: "string", minLength: 1 } },
    },
});
// warnings include keyword "minLength"
```

## Edge cases

Returns `undefined` when `schema` is not a schema. Request-wide limits of 20 tools, 24 optional parameters, and 16 unions are on `checkToolSchema`. A bad option throws `TypeError`.

## Related

- [`checkToolSchema`](../check-tool-schema/check-tool-schema.md) accepts several schemas for one Anthropic request.
