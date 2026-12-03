# `repairJson`

Returns strict JSON text for model output, or `undefined` when it cannot.

## Import

```ts
import { repairJson } from "@sgx4u/llm-json";
```

## Signature

```ts
function repairJson(text: string): string | undefined;
```

## Parameters

### `text`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Model output, possibly wrapped in prose or a code fence.

## Examples

```ts
repairJson("{a: 1,}");
// '{"a":1}'

repairJson('{"a": "hi');
// '{"a":"hi"}'
```

## Edge cases

Already-valid JSON is returned with only the outer whitespace removed, so `JSON.parse` sees the same value, including `-0`. The repair closes an open string, array, or object, drops a trailing incomplete number such as `1.` or `1e`, and keeps a lexically complete number such as `12`. A trailing backslash inside a string is dropped and the string is closed. A `\u` escape with fewer than four hex digits is dropped, and the next character is read as usual, so it can still close the string: `"\u12"` becomes `""`. A JSON string, number, or literal is kept even though it has no braces, and text with no object or array is repaired as one primitive, so `True` becomes `true` and `'hi'` becomes `"hi"`. An unquoted word is repaired only as a key, so `{a: 1}` becomes `{"a":1}` but `[hello]` is not JSON. A cut-off literal such as `[tru` is dropped like a cut-off number. `undefined` when the text is not JSON and no object or array can be repaired, such as `[1,,2]` or `[hello]`. Nesting deeper than 512 containers returns `undefined` instead of overflowing the stack in `JSON.stringify`. A non-string `text` throws `TypeError`. The output is always accepted by `JSON.parse` when it is not `undefined`.

## Related

- [`extractJson`](../extract-json/extract-json.md) returns the slice this function repairs.
- [`parseLlmJson`](../parse-llm-json/parse-llm-json.md) repairs and then returns the value.
