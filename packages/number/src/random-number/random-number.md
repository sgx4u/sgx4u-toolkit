# `randomNumber`

Returns a float in the range. `includeUpper` defaults to `false`. Not cryptographically secure.

## Import

```ts
import { randomNumber } from "@sgx4u/number";
```

## Signature

```ts
function randomNumber(randomNumberArguments: RandomNumberArgumentsType): number;
```

## Parameters

### `lower`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** Inclusive lower bound.

### `upper`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** Upper bound. Excluded unless `includeUpper` is true.

### `includeUpper`

- **Type:** `boolean`
- **Required:** no
- **Default:** `false`
- **Meaning:** Whether `upper` is a possible result.

### `random`

- **Type:** `() => number`
- **Required:** no
- **Default:** `Math.random`
- **Meaning:** Source of a float in `[0, 1)`.

## Examples

```ts
randomNumber({ lower: 0, upper: 10, random: () => 0.5 });
// 5
```

## Edge cases

A call throws a `RangeError` when a bound is not finite, `lower` is greater than `upper`, the half-open range is empty, or `random` is outside `[0, 1)`. A span wider than the largest double is sampled without overflow.

## Related

- [`randomInteger`](../random-integer/random-integer.md) Returns an integer in the range.
- [`randomNumberSecure`](../random-number-secure/random-number-secure.md) Returns a float in the range using `crypto.getRandomValues`.
