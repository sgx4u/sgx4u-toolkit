# `checkGeminiToolSchema`

Lists the warnings `toGeminiToolSchema` would produce for the same schema.

## Import

```ts
import { checkGeminiToolSchema } from "@sgx4u/tool-schema/gemini";
```

## Signature

```ts
function checkGeminiToolSchema(
    options: CheckGeminiToolSchemaOptionsType,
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
- **Meaning:** Same lossy mode as `toGeminiToolSchema`. The schema is discarded.

## Examples

```ts
checkGeminiToolSchema({
    schema: {
        type: "object",
        properties: { city: { type: "string", minLength: 1 } },
    },
});
// warnings include keyword "minLength"
```

## Edge cases

Returns `undefined` when `schema` is not a schema. A bad option throws `TypeError`.

## Related

- [`toGeminiToolSchema`](../to-gemini-tool-schema/to-gemini-tool-schema.md) returns the schema as well.
