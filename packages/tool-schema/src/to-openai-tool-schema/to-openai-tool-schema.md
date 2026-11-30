# `toOpenAIToolSchema`

Turns a schema into an OpenAI strict JSON Schema and lists every lossy change.

## Import

```ts
import { toOpenAIToolSchema } from "@sgx4u/tool-schema/openai";
```

## Signature

```ts
function toOpenAIToolSchema(
    options: ToOpenAIToolSchemaOptionsType,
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
- **Meaning:** Which side of a Standard JSON Schema to convert.

### `lossy`

- **Type:** `"drop" | "describe" | "error"`
- **Required:** no
- **Default:** `"describe"`
- **Meaning:** How unsupported keywords are reported. `"error"` withholds the schema.

### `fineTuned`

- **Type:** `boolean`
- **Required:** no
- **Default:** `false`
- **Meaning:** Also drop string length, `pattern`, `format`, numeric bounds, `patternProperties`, and array length keywords.

## Examples

```ts
toOpenAIToolSchema({
    schema: {
        type: "object",
        properties: { city: { type: "string" } },
        required: ["city"],
    },
});
// { jsonSchema: { type: "object", properties: { city: { type: "string" } }, required: ["city"], additionalProperties: false }, warnings: [] }
```

## Edge cases

Every object gets `additionalProperties: false` and lists every property in `required`. An optional property stays required and gains `null`. The root must be an object and must not use `anyOf`; otherwise `jsonSchema` is `undefined`. Local `$ref` and `$defs` are kept, including recursion. A non-schema returns `undefined`. A bad option throws `TypeError`.

## Related

- [`toOpenAITool`](../to-openai-tool/to-openai-tool.md) wraps the schema in an OpenAI tool.
- [`toToolSchema`](../to-tool-schema/to-tool-schema.md) selects the provider with an argument.
