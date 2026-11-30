# `toAnthropicToolSchema`

Turns a schema into an Anthropic strict JSON Schema and lists every lossy change.

## Import

```ts
import { toAnthropicToolSchema } from "@sgx4u/tool-schema/anthropic";
```

## Signature

```ts
function toAnthropicToolSchema(
    options: ToAnthropicToolSchemaOptionsType,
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
- **Meaning:** How unsupported keywords are reported. `"error"` withholds the schema when a keyword would be lost, including a recursive `$ref`.

## Examples

```ts
toAnthropicToolSchema({
    schema: {
        type: "object",
        properties: { city: { type: "string", minLength: 1 } },
        required: ["city"],
    },
    lossy: "describe",
});
// jsonSchema.properties.city.description === "Must be at least 1 characters."
```

## Edge cases

`oneOf` becomes `anyOf`. Object nodes get `additionalProperties: false`. `minItems` stays only for `0` and `1`. A pattern with a backreference, lookaround, or word boundary is removed. A recursive local `$ref` is removed. A root whose `type` is not `"object"` is returned with a warning. A non-schema returns `undefined`. A bad option throws `TypeError`.

## Related

- [`toAnthropicTool`](../to-anthropic-tool/to-anthropic-tool.md) wraps the schema in an Anthropic tool.
- [`checkToolSchema`](../check-tool-schema/check-tool-schema.md) counts the request-wide Anthropic limits.
