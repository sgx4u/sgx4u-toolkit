# `any`

Reports whether any entry is `true`, and an empty list is `false`.

## Import

```ts
import { any } from "@sgx4u/boolean";
```

## Signature

```ts
function any(values: readonly unknown[]): boolean | undefined;
```

## Parameters

### `values`

- **Type:** `readonly unknown[]`
- **Required:** yes
- **Default:**
- **Meaning:** The booleans to combine. The array is read and left unchanged. An empty list is `false`, matching `Array#some`.

## Examples

```ts
any([]);
// false

any([false, true]);
// true
```

## Edge cases

An empty list is `false`. One `true` makes the result `true`. A list of only `false` is `false`. A non-boolean entry, including a hole or `new Boolean(true)`, returns `undefined`. `any` throws `TypeError` when `values` is not an array, including `null` and an array-like object.

## Related

- [`nor`](../nor/nor.md) is the negation of this result.
- [`all`](../all/all.md) requires every entry to be `true`.
- [`anyPass`](../any-pass/any-pass.md) asks the same question of predicates.
