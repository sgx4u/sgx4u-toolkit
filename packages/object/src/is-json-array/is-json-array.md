# `isJSONArray`

Reports whether `value` is a JSON array.

## Import

```ts
import { isJSONArray } from "@sgx4u/object";
```

## Signature

```ts
function isJSONArray(value: unknown): value is JSONArrayType;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** Holes, `undefined` elements, and cycles return `false`. The function does not throw.

## Examples

```ts
isJSONArray([1, null]);
// true
```

## Edge cases

An array: Not a plain object. `isObjectLike` returns `true`.
A cycle: `isJSONValue` returns `false`. `hasCircularReference` returns `true`. `isDeepFrozen` visits the cycle once.

## Related

- [`isValidJSON`](../is-valid-json/is-valid-json.md) Use it when the input is text that `parseJSON` accepts.
- [`parseJSON`](../parse-json/parse-json.md) Use it when you need the parsed value, not only a yes or no.
- [`stringifyJSON`](../stringify-json/stringify-json.md) Use it when you need JSON text.
