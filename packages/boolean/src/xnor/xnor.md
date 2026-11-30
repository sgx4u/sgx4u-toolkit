# `xnor`

Reports whether an even number of entries are `true`, and an empty list is `true`.

## Import

```ts
import { xnor } from "@sgx4u/boolean";
```

## Signature

```ts
function xnor(values: readonly unknown[]): boolean | undefined;
```

## Parameters

### `values`

- **Type:** `readonly unknown[]`
- **Required:** yes
- **Default:**
- **Meaning:** The booleans to combine. The array is read and left unchanged. For two values this is also equivalence. For three or more it is parity, not "all equal".

## Examples

```ts
xnor([]);
// true

xnor([true, false]);
// false

xnor([true, true, true]);
// false
```

## Edge cases

An empty list is `true`. `xnor([true, true, true])` is `false` because three is odd, even though every entry matches. A non-boolean entry, including a hole or `new Boolean(true)`, returns `undefined`. `xnor` throws `TypeError` when `values` is not an array, including `null` and an array-like object.

## Related

- [`areEqual`](../are-equal/are-equal.md) requires every entry to be the same boolean, which is a different question once the list has three or more entries.
- [`xor`](../xor/xor.md) is odd parity.
