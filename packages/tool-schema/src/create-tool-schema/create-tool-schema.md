# `createToolSchema`

Returns tool schema helpers with provider, lossy mode, and io bound as defaults.

## Import

```ts
import { createToolSchema } from "@sgx4u/tool-schema";
```

## Signature

```ts
function createToolSchema(
    options: CreateToolSchemaOptionsType,
): ToolSchemaInstanceType;
```

## Parameters

### `provider`

- **Type:** `"openai" | "anthropic" | "gemini" | "mcp"`
- **Required:** yes
- **Default:**
- **Meaning:** Provider stored on the instance. Calls cannot switch it.

### `lossy`

- **Type:** `"drop" | "describe" | "error"`
- **Required:** no
- **Default:** `"describe"`
- **Meaning:** Lossy mode used when a call omits `lossy`.

### `io`

- **Type:** `"input" | "output"`
- **Required:** no
- **Default:** `"input"`
- **Meaning:** Standard JSON Schema side used when a call omits `io`.

### `fineTuned`

- **Type:** `boolean`
- **Required:** no
- **Default:** `false`
- **Meaning:** OpenAI fine-tuned keyword set used when a call omits `fineTuned`.

## Examples

```ts
const anthropic = createToolSchema({ provider: "anthropic", lossy: "drop" });
anthropic.toToolSchema({
    schema: {
        type: "object",
        properties: { city: { type: "string", minLength: 2 } },
    },
});
// { jsonSchema: { type: "object", properties: { city: { type: "string" } }, additionalProperties: false, required: ["city"] }, warnings: [...] }
```

## Edge cases

A defined `lossy`, `io`, or `fineTuned` on a later call replaces the stored value for that call only. An omitted field, or one set to `undefined`, keeps the stored default. Two instances do not share option objects. The package functions keep their own defaults. A non-object `options`, or a bad `provider`, `lossy`, `io`, or `fineTuned`, throws `TypeError` at creation.

## Related

- [`toToolSchema`](../to-tool-schema/to-tool-schema.md) is the unbound converter.
- [`toTool`](../to-tool/to-tool.md) is the unbound tool builder.
