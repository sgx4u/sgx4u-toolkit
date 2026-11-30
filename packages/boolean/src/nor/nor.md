# `nor`

Reports the negation of `any`, and an empty list is `true`.

## Import

```ts
import { nor } from "@sgx4u/boolean";
```

## Signature

```ts
function nor(values: readonly unknown[]): boolean | undefined;
```

## Parameters

### `values`

- **Type:** `readonly unknown[]`
- **Required:** yes
- **Default:**
- **Meaning:** The booleans to combine. The array is read and left unchanged. An empty list is `true` because `any([])` is `false`.

## Examples

```ts
nor([]);
// true

nor([false, false]);
// true

nor([true, false]);
// false
```

## Edge cases

An empty list is `true`. A list of only `false` is `true`. One `true` makes the result `false`. A non-boolean entry, including a hole or `new Boolean(true)`, returns `undefined`. `nor` throws `TypeError` when `values` is not an array, including `null` and an array-like object.

## Related

- [`none`](../none/none.md) has the same truth table. `nor` is the logic-gate name and `none` is the everyday name.
- [`any`](../any/any.md) is the result this function negates.
- [`nand`](../nand/nand.md) negates `all` instead of `any`.
