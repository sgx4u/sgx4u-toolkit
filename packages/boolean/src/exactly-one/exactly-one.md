# `exactlyOne`

Reports whether precisely one entry is `true`, and an empty list is `false`.

## Import

```ts
import { exactlyOne } from "@sgx4u/boolean";
```

## Signature

```ts
function exactlyOne(values: readonly unknown[]): boolean | undefined;
```

## Parameters

### `values`

- **Type:** `readonly unknown[]`
- **Required:** yes
- **Default:**
- **Meaning:** The booleans to combine. The array is read and left unchanged. An empty list is `false`. A list of one `true` is `true`.

## Examples

```ts
exactlyOne([]);
// false

exactlyOne([true, false, false]);
// true

exactlyOne([true, true]);
// false
```

## Edge cases

An empty list is `false`. Two or more `true` entries make the result `false`. A non-boolean entry, including a hole or `new Boolean(true)`, returns `undefined`. `exactlyOne` throws `TypeError` when `values` is not an array, including `null` and an array-like object.

## Related

- [`xor`](../xor/xor.md) is odd parity. For two values the results match. For three or more, `xor([true, true, true])` is `true` and `exactlyOne` of that list is `false`.
- [`exactlyOnePass`](../exactly-one-pass/exactly-one-pass.md) asks the same question of predicates.
