# `createLlmJson`

Returns `parseLlmJson` with `schema`, `repair`, `partial`, and `maximumDepth` bound in.

## Import

```ts
import { createLlmJson } from "@sgx4u/llm-json";
```

## Signature

```ts
function createLlmJson<Output = unknown>(
    options?: CreateLlmJsonOptions<Output>,
): LlmJsonInstance<Output>;
```

## Parameters

### `schema`

- **Type:** `StandardSchemaV1<unknown, Output>`
- **Required:** no
- **Default:** omitted. Calls are not validated unless they pass `schema`.
- **Meaning:** Stored schema. A call can replace it.

### `repair`

- **Type:** `boolean`
- **Required:** no
- **Default:** `true`
- **Meaning:** Stored repair flag. A call can replace it.

### `partial`

- **Type:** `boolean`
- **Required:** no
- **Default:** `false`
- **Meaning:** Stored partial flag. A call can replace it.

### `maximumDepth`

- **Type:** `number`
- **Required:** no
- **Default:** `512`
- **Meaning:** Stored depth limit. A call can replace it.

## Examples

```ts
await createLlmJson({ partial: true }).parseLlmJson({ text: '{"a": 12' });
// { value: {}, complete: false, issues: [] }
```

## Edge cases

A defined field on a later call replaces the stored default. An omitted field, or one set to `undefined`, keeps the stored default. Two instances do not share option objects, and creating one does not change `parseLlmJson` imported from the package root. A bad option throws `TypeError` at creation. A bad `maximumDepth` throws `RangeError` at creation. The returned `parseLlmJson` still throws for a bad per-call option.

## Related

- [`parseLlmJson`](../parse-llm-json/parse-llm-json.md) is the same function with no stored defaults.
