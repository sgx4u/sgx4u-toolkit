# `countTrue`

Counts entries that are `true`, and an empty list is `0`.

## Import

```ts
import { countTrue } from "@sgx4u/boolean";
```

## Signature

```ts
function countTrue(values: readonly unknown[]): number | undefined;
```

## Parameters

### `values`

- **Type:** `readonly unknown[]`
- **Required:** yes
- **Default:**
- **Meaning:** The booleans to count. The array is read and left unchanged. An empty list is `0`. A non-boolean does not produce a partial count.

## Examples

```ts
countTrue([]);
// 0

countTrue([true, false, true]);
// 2
```

## Edge cases

An empty list is `0`. Only primitive `true` entries are counted. A non-boolean entry, including a hole or `new Boolean(true)`, returns `undefined`. `countTrue` throws `TypeError` when `values` is not an array, including `null` and an array-like object.

## Related

- [`isMajorityTrue`](../is-majority-true/is-majority-true.md) compares the `true` count with the `false` count.
- [`exactlyOne`](../exactly-one/exactly-one.md) reports whether that count is one.
