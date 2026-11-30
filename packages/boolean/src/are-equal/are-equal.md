# `areEqual`

Reports whether every entry is the same boolean, and an empty list is `true`.

## Import

```ts
import { areEqual } from "@sgx4u/boolean";
```

## Signature

```ts
function areEqual(values: readonly unknown[]): boolean | undefined;
```

## Parameters

### `values`

- **Type:** `readonly unknown[]`
- **Required:** yes
- **Default:**
- **Meaning:** The booleans to compare. The array is read and left unchanged. An empty list and a list of one boolean are `true`.

## Examples

```ts
areEqual([]);
// true

areEqual([true, true, true]);
// true

areEqual([true, false]);
// false
```

## Edge cases

An empty list is `true`. A list of one boolean is `true`. `[false, false]` is `true`. A non-boolean entry, including a hole or `new Boolean(true)`, returns `undefined`. `areEqual` throws `TypeError` when `values` is not an array, including `null` and an array-like object.

## Related

- [`xnor`](../xnor/xnor.md) is even parity. For two values the results match. For three `true` values, `xnor` is `false` and `areEqual` is `true`.
