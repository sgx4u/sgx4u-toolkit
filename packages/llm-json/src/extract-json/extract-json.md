# `extractJSON`

Returns the first JSON object or array in `text`, including a truncated one.

## Import

```ts
import { extractJSON } from "@sgx4u/llm-json";
```

## Signature

```ts
function extractJSON(text: string): string | undefined;
```

## Parameters

### `text`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Model output. Prose and a code fence may surround the value.

## Examples

```ts
extractJSON('Sure {"a": 1} thanks');
// '{"a": 1}'

extractJSON("here [1, 2");
// "[1, 2"
```

## Edge cases

A ` ```json ` fence is used before an untagged fence, and either fence is used before a `{` or `[` in the surrounding prose. The fence language is matched without regard to case. A fence tagged as another language is skipped. The returned slice is the model's text, not a repaired document, so `{a: 1}` can be returned when that is the span a later repair can read. A bracketed word such as `[todo]` is prose, not an array, so the search moves on to the next `{` or `[`. `undefined` when the text has no object or array. A non-string `text` throws `TypeError`.

## Related

- [`repairJSON`](../repair-json/repair-json.md) turns this slice into strict JSON text.
- [`parsePartialJSON`](../parse-partial-json/parse-partial-json.md) parses strict JSON and does not search through prose.
