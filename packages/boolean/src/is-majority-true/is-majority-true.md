# `isMajorityTrue`

Reports whether `true` strictly outnumbers `false`, and a tie or an empty list is `false`.

## Import

```ts
import { isMajorityTrue } from "@sgx4u/boolean";
```

## Signature

```ts
function isMajorityTrue(values: readonly unknown[]): boolean | undefined;
```

## Parameters

### `values`

- **Type:** `readonly unknown[]`
- **Required:** yes
- **Default:**
- **Meaning:** The booleans to compare. The array is read and left unchanged. A tie, including `[true, false]` and `[]`, is `false`.

## Examples

```ts
isMajorityTrue([]);
// false

isMajorityTrue([true, true, false]);
// true

isMajorityTrue([true, false]);
// false
```

## Edge cases

An empty list is `false`. A tie is `false`. `[true]` is `true` and `[false]` is `false`. A non-boolean entry returns `undefined`, not `false`, so a bad list is not reported as "no majority". `isMajorityTrue` throws `TypeError` when `values` is not an array, including `null` and an array-like object.

## Related

- [`countTrue`](../count-true/count-true.md) returns the number of `true` entries instead of comparing the two sides.
- [`all`](../all/all.md) requires every entry to be `true`, including a list that is only one `false` short of a majority.
