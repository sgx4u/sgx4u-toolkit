# `parseLLMJSON`

Extracts JSON from model output, repairs it, and validates it.

## Import

```ts
import { parseLLMJSON } from "@sgx4u/llm-json";
```

## Signature

```ts
function parseLLMJSON<Output = unknown>(
    options: ParseLLMJSONOptions<Output>,
): Promise<LLMJSONResult<Output> | undefined>;
```

## Parameters

### `text`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Model output that may wrap JSON in prose or a code fence.

### `schema`

- **Type:** `StandardSchemaV1<unknown, Output>`
- **Required:** no
- **Default:** omitted. The value is not validated and `issues` is empty.
- **Meaning:** Checked with `await schema["~standard"].validate(value)` after a value is read. A thrown error from `validate` propagates. A callable schema, such as an ArkType type, is accepted.

### `repair`

- **Type:** `boolean`
- **Required:** no
- **Default:** `true`
- **Meaning:** When `true`, quotes, commas, comments, literals, and missing closers are repaired. When `false`, only strict JSON is accepted.

### `partial`

- **Type:** `boolean`
- **Required:** no
- **Default:** `false`
- **Meaning:** When `true`, a lexically complete number that still touches the end of the text is dropped. When `false`, that number is kept. With `repair: false`, truncated text returns `undefined` unless this is `true`.

### `maximumDepth`

- **Type:** `number`
- **Required:** no
- **Default:** `512`
- **Meaning:** Deepest container nesting that is still parsed. Past this, the function returns `undefined`.

## Examples

````ts
await parseLLMJSON({ text: '```json\n{"a":1}\n```' });
// { value: { a: 1 }, complete: true, issues: [] }

await parseLLMJSON({ text: '{"a": 12', partial: true });
// { value: {}, complete: false, issues: [] }
````

## Edge cases

A complete JSON string that contains `{` or `[`, such as `"{"`, is kept as that string rather than extracted as an object or array. Text with no object or array is read as one root primitive, so `42`, `""`, and, with repair, `True` or `None` are values. `undefined` when no JSON value can be read. `complete` is true only when the extracted value was already finished, not merely closed by repair. `value` is `Output` when `complete` is true and `issues` is empty. Otherwise it is a deep partial of `Output`. A bad option throws `TypeError`. A bad `maximumDepth` throws `RangeError`. The function does not throw because the model text is invalid.

## Related

- [`createLLMJSON`](../create-llm-json/create-llm-json.md) binds these options as defaults.
- [`parsePartialJSON`](../parse-partial-json/parse-partial-json.md) parses one strict JSON text and does not validate.
