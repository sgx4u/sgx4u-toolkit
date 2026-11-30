# `toGeminiToolSchema`

Turns a schema into Gemini JSON Schema and lists every lossy change.

## Import

```ts
import { toGeminiToolSchema } from "@sgx4u/tool-schema/gemini";
```

## Signature

```ts
function toGeminiToolSchema(
    options: ToGeminiToolSchemaOptionsType,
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
- **Meaning:** Which side of a Standard JSON Schema to convert. Use the result as `parametersJsonSchema` for a function or as `responseJsonSchema` for structured output. Do not also send the legacy OpenAPI `parameters` field.

### `lossy`

- **Type:** `"drop" | "describe" | "error"`
- **Required:** no
- **Default:** `"describe"`
- **Meaning:** How keywords Gemini strips are reported.

## Examples

```ts
toGeminiToolSchema({
    schema: {
        type: "object",
        properties: { city: { type: "string", minLength: 1 } },
        required: ["city"],
    },
    lossy: "drop",
});
// jsonSchema.properties.city is { type: "string" }
```

## Edge cases

`minLength`, `maxLength`, `minProperties`, `maxProperties`, `uniqueItems`, `contains`, `minContains`, and `maxContains` are removed. `minimum`, `maximum`, `prefixItems`, and `anyOf` stay. `const` becomes `enum`. A root whose `type` is not `"object"` is returned with a warning. Nesting past 10 levels warns that Gemini may return `400 INVALID_ARGUMENT`. Google does not publish a numeric depth. A non-schema returns `undefined`. A bad option throws `TypeError`.

## Related

- [`toGeminiTool`](../to-gemini-tool/to-gemini-tool.md) wraps the schema in a function declaration.
