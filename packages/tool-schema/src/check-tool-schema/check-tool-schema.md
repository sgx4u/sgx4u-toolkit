# `checkToolSchema`

Lists the warnings `toToolSchema` would produce for the same schema.

## Import

```ts
import { checkToolSchema } from "@sgx4u/tool-schema";
```

## Signature

```ts
function checkToolSchema(
    options: CheckToolSchemaOptionsType,
): ToolSchemaWarningType[] | undefined;
```

## Parameters

### `schema`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The schema to inspect. Same values as `toToolSchema`.

### `provider`

- **Type:** `"openai" | "anthropic" | "gemini" | "mcp"`
- **Required:** yes
- **Default:**
- **Meaning:** Which provider's rules to apply.

### `io`

- **Type:** `"input" | "output"`
- **Required:** no
- **Default:** `"input"`
- **Meaning:** Which side of a Standard JSON Schema to read.

### `lossy`

- **Type:** `"drop" | "describe" | "error"`
- **Required:** no
- **Default:** `"describe"`
- **Meaning:** Same lossy mode as `toToolSchema`. The schema is not returned.

### `fineTuned`

- **Type:** `boolean`
- **Required:** no
- **Default:** `false`
- **Meaning:** OpenAI fine-tuned keyword set.

### `schemas`

- **Type:** `readonly unknown[]`
- **Required:** no
- **Default:** omitted. Only `schema` is checked.
- **Meaning:** Other tool schemas in the same request. Anthropic's limits of 20 strict tools, 24 optional parameters, and 16 union-typed parameters are counted across `schema` and `schemas`. Each extra schema's warnings are prefixed with `/schemas/{index}`.

## Examples

```ts
checkToolSchema({
    schema: {
        type: "object",
        properties: { city: { type: "string", minLength: 2 } },
    },
    provider: "anthropic",
});
// [{ path: "/properties/city/minLength", keyword: "minLength", provider: "anthropic", action: "described", message: "Must be at least 2 characters." }, ...]
```

## Edge cases

Returns `undefined` when `schema` is not a schema. An entry in `schemas` that is not a schema, including `undefined`, adds one warning and is skipped. `schemas` that is not an array throws `TypeError`. The other throws match `toToolSchema`, and the messages name `checkToolSchema`.

## Related

- [`toToolSchema`](../to-tool-schema/to-tool-schema.md) returns the schema and the same warnings.
