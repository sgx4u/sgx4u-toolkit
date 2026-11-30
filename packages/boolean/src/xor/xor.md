# `xor`

Reports whether an odd number of entries are `true`, and an empty list is `false`.

## Import

```ts
import { xor } from "@sgx4u/boolean";
```

## Signature

```ts
function xor(values: readonly unknown[]): boolean | undefined;
```

## Parameters

### `values`

- **Type:** `readonly unknown[]`
- **Required:** yes
- **Default:**
- **Meaning:** The booleans to combine. The array is read and left unchanged. For two values this is "different". For three or more it is parity, not "exactly one".

## Examples

```ts
xor([]);
// false

xor([true, false]);
// true

xor([true, true, true]);
// true
```

## Edge cases

An empty list has an even count, so the result is `false`. `xor([true, true, true])` is `true` because three is odd. A non-boolean entry, including a hole or `new Boolean(true)`, returns `undefined`. `xor` throws `TypeError` when `values` is not an array, including `null` and an array-like object.

## Related

- [`exactlyOne`](../exactly-one/exactly-one.md) requires precisely one `true`, which is a different question once the list has three or more entries.
- [`xnor`](../xnor/xnor.md) is even parity.
