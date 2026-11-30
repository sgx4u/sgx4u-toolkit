# `all`

Reports whether every entry is `true`, and an empty list is `true`.

## Import

```ts
import { all } from "@sgx4u/boolean";
```

## Signature

```ts
function all(values: readonly unknown[]): boolean | undefined;
```

## Parameters

### `values`

- **Type:** `readonly unknown[]`
- **Required:** yes
- **Default:**
- **Meaning:** The booleans to combine. The array is read and left unchanged. An empty list is `true`, matching `Array#every`.

## Examples

```ts
all([]);
// true

all([true, false]);
// false
```

## Edge cases

An empty list is `true`. A list of only `true` is `true`. Any `false` makes the result `false`. A non-boolean entry, including a hole or `new Boolean(true)`, returns `undefined` instead of coercing. `all` throws `TypeError` when `values` is not an array, including `null` and an array-like object. The message names `values` and the value received.

## Related

- [`nand`](../nand/nand.md) is the negation of this result.
- [`any`](../any/any.md) is true when at least one entry is `true`.
- [`allPass`](../all-pass/all-pass.md) asks the same question of predicates.
