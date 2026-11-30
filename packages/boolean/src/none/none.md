# `none`

Reports whether no entry is `true`, and an empty list is `true`.

## Import

```ts
import { none } from "@sgx4u/boolean";
```

## Signature

```ts
function none(values: readonly unknown[]): boolean | undefined;
```

## Parameters

### `values`

- **Type:** `readonly unknown[]`
- **Required:** yes
- **Default:**
- **Meaning:** The booleans to combine. The array is read and left unchanged. An empty list is `true` because it contains no `true`.

## Examples

```ts
none([]);
// true

none([false, false]);
// true

none([true, false]);
// false
```

## Edge cases

An empty list is `true`. A list of only `false` is `true`. One `true` makes the result `false`. A non-boolean entry, including a hole or `new Boolean(true)`, returns `undefined`. `none` throws `TypeError` when `values` is not an array, including `null` and an array-like object.

## Related

- [`nor`](../nor/nor.md) has the same truth table. `nor` is the logic-gate name and `none` is the everyday name.
- [`any`](../any/any.md) is true when at least one entry is `true`.
- [`nonePass`](../none-pass/none-pass.md) asks the same question of predicates.
