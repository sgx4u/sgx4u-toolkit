# `isJSONValue`

Reports whether `value` is JSON data.

## Import

```ts
import { isJSONValue } from "@sgx4u/object";
```

## Signature

```ts
function isJSONValue(value: unknown): value is JSONValueType;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** Objects, arrays, strings, finite numbers, booleans, and `null` qualify. `undefined`, functions, symbols, bigints, `NaN`, infinities, symbol keys, holes, and cycles do not. A shared reference that is not a cycle is allowed. The function does not throw.

## Examples

```ts
isJSONValue({ ok: true });
// true
```

## Edge cases

An array: Not a plain object. `isObjectLike` returns `true`.
A cycle: `isJSONValue` returns `false`. `hasCircularReference` returns `true`. `isDeepFrozen` visits the cycle once.

## Related

- [`isJSONArray`](../is-json-array/is-json-array.md) Use it when the value is a JSON array.
- [`isValidJSON`](../is-valid-json/is-valid-json.md) Use it when the input is text that `parseJSON` accepts.
- [`parseJSON`](../parse-json/parse-json.md) Use it when you need the parsed value, not only a yes or no.
