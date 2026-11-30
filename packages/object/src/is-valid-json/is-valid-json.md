# `isValidJSON`

Reports whether `text` is JSON text `parseJSON` accepts.

## Import

```ts
import { isValidJSON } from "@sgx4u/object";
```

## Signature

```ts
function isValidJSON(text: unknown): boolean;
```

## Parameters

### `text`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** Non-strings return `false`. The function does not throw.

## Examples

```ts
isValidJSON('{"id":1}');
// true
isValidJSON("{");
// false
isValidJSON(null);
// false
```

## Edge cases

`true` only when `text` is a string and `parseJSON(text)` does not return `undefined`. Non-strings are `false`. JSON that contains a dangerous key is still valid text; `parseJSON` drops those keys and returns an object.

`"null"`, `"0"`, `"[]"`, `"{}"`: `true`.
`""`, `"undefined"`, `"{"`: `false`.
A number, `null`, `undefined`, an object, or an array: `false`.

## Related

- [`parseJSON`](../parse-json/parse-json.md) Use it when you need the parsed value, not only a yes or no.
- [`stringifyJSON`](../stringify-json/stringify-json.md) Use it when you need JSON text.
- [`isJSONValue`](../is-json-value/is-json-value.md) Use it when the value is JSON data.
