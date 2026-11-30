# `randomBigInt`

Returns a bigint in the range. `includeUpper` defaults to `true`. Not cryptographically secure.

## Import

```ts
import { randomBigInt } from "@sgx4u/number";
```

## Signature

```ts
function randomBigInt(randomBigIntArguments: RandomBigIntArgumentsType): bigint;
```

## Parameters

### `lower`

- **Type:** `bigint`
- **Required:** yes
- **Default:**
- **Meaning:** Inclusive lower bound.

### `upper`

- **Type:** `bigint`
- **Required:** yes
- **Default:**
- **Meaning:** Upper bound. Included when `includeUpper` is true.

### `includeUpper`

- **Type:** `boolean`
- **Required:** no
- **Default:** `true`
- **Meaning:** Whether `upper` is a possible result.

### `random`

- **Type:** `() => number`
- **Required:** no
- **Default:** `Math.random`
- **Meaning:** Source of a float in `[0, 1)`.

## Examples

```ts
randomBigInt({ lower: 1n, upper: 3n, random: () => 0 });
// 1n
```

## Edge cases

A call throws a `RangeError` when `lower` is greater than the included end, or `random` is outside `[0, 1)`.

## Related

- [`randomInteger`](../random-integer/random-integer.md) Returns an integer in the range.
