# `checkOpenAIToolSchema`

Lists the warnings `toOpenAIToolSchema` would produce for the same schema.

## Import

```ts
import { checkOpenAIToolSchema } from "@sgx4u/tool-schema/openai";
```

## Signature

```ts
function checkOpenAIToolSchema(
    options: CheckOpenAIToolSchemaOptionsType,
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
- **Meaning:** Same lossy mode as `toOpenAIToolSchema`. The schema is discarded.

### `fineTuned`

- **Type:** `boolean`
- **Required:** no
- **Default:** `false`
- **Meaning:** Use the smaller fine-tuned keyword set.

## Examples

```ts
checkOpenAIToolSchema({
    schema: {
        type: "object",
        properties: { city: { type: "string" } },
        allOf: [],
    },
});
// [{ path: "/allOf", keyword: "allOf", provider: "openai", action: "described", message: "Must match every combined schema." }]
```

## Edge cases

Returns `undefined` when `schema` is not a schema. Throws `TypeError` for a bad option, matching `toOpenAIToolSchema`.

## Related

- [`toOpenAIToolSchema`](../to-openai-tool-schema/to-openai-tool-schema.md) returns the schema as well.
