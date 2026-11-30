# `nand`

Reports the negation of `all`, and an empty list is `false`.

## Import

```ts
import { nand } from "@sgx4u/boolean";
```

## Signature

```ts
function nand(values: readonly unknown[]): boolean | undefined;
```

## Parameters

### `values`

- **Type:** `readonly unknown[]`
- **Required:** yes
- **Default:**
- **Meaning:** The booleans to combine. The array is read and left unchanged. An empty list is `false` because `all([])` is `true`.

## Examples

```ts
nand([]);
// false

nand([true, false]);
// true
```

## Edge cases

An empty list is `false`. The result is `true` when at least one entry is `false`, and `false` when every entry is `true`. A non-boolean entry, including a hole or `new Boolean(true)`, returns `undefined`. `nand` throws `TypeError` when `values` is not an array, including `null` and an array-like object.

## Related

- [`all`](../all/all.md) is the result this function negates.
- [`nor`](../nor/nor.md) negates `any` instead of `all`.
