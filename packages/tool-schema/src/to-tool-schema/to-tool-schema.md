# `toToolSchema`

Turns a schema into a provider-correct JSON Schema and lists every lossy change.

## Import

```ts
import { toToolSchema } from "@sgx4u/tool-schema";
```

## Signature

```ts
function toToolSchema(
    options: ToToolSchemaOptionsType,
): ToolSchemaResultType | undefined;
```

## Parameters

### `schema`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** A Standard JSON Schema object, or a plain JSON Schema object. Call `.input({ target: "draft-2020-12" })` for tool parameters and `.output` for structured output, falling back to `"draft-07"` when the first target throws. A plain object is used as the document.

### `provider`

- **Type:** `"openai" | "anthropic" | "gemini" | "mcp"`
- **Required:** yes
- **Default:**
- **Meaning:** Which provider's rules to apply.

### `io`

- **Type:** `"input" | "output"`
- **Required:** no
- **Default:** `"input"`
- **Meaning:** Which side of a Standard JSON Schema to convert. Plain JSON Schema objects ignore this field.

### `lossy`

- **Type:** `"drop" | "describe" | "error"`
- **Required:** no
- **Default:** `"describe"`
- **Meaning:** `"drop"` removes an unsupported keyword. `"describe"` removes it and appends a plain sentence to `description`, except for a pure annotation such as `$schema` or `examples`, which is dropped without a sentence. `"error"` returns `jsonSchema: undefined` and the warnings, without throwing.

### `fineTuned`

- **Type:** `boolean`
- **Required:** no
- **Default:** `false`
- **Meaning:** For OpenAI, also drop string length, `pattern`, `format`, numeric bounds, `patternProperties`, and array length keywords. Other providers ignore it.

## Examples

```ts
toToolSchema({
    schema: {
        type: "object",
        properties: { city: { type: "string" } },
    },
    provider: "openai",
});
// {
//   jsonSchema: {
//     type: "object",
//     properties: { city: { type: ["string", "null"] } },
//     additionalProperties: false,
//     required: ["city"],
//   },
//   warnings: [/* additionalProperties, type, required */],
// }
```

## Edge cases

A value that is neither a Standard JSON Schema nor a plain object returns `undefined`. Boolean schemas (`true` and `false`) are not objects, so they return `undefined`. The input object is not mutated. OpenAI withholds the schema when the root is not an object or the root uses `anyOf`. `"error"` withholds the schema when a keyword would be dropped or a lossy rewrite would run, and still returns the warnings. A schema whose objects and arrays nest more than 500 levels deep is not converted: the result is `{ jsonSchema: undefined, warnings }` with one `"schema"` warning. A callable Standard JSON Schema, such as an ArkType type, is read like an object one. A missing `schema`, a bad `provider`, `lossy`, `io`, or `fineTuned`, or a non-object `options` throws `TypeError`. The message names the argument and the received value.

## Related

- [`toTool`](../to-tool/to-tool.md) wraps the same schema in the provider's tool object.
- [`checkToolSchema`](../check-tool-schema/check-tool-schema.md) returns only the warnings.
- [`createToolSchema`](../create-tool-schema/create-tool-schema.md) binds `provider`, `lossy`, and `io`.
