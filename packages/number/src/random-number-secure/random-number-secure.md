# `randomNumberSecure`

Returns a float in the range using `crypto.getRandomValues`. `includeUpper` defaults to `false`.

## Import

```ts
import { randomNumberSecure } from "@sgx4u/number";
```

## Signature

```ts
function randomNumberSecure(
    randomNumberSecureArguments: RandomNumberSecureArgumentsType,
): number;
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

## Examples

```ts
randomNumberSecure({ lower: 4, upper: 4, includeUpper: true });
// 4
```

## Edge cases

A call throws a `TypeError` when `crypto.getRandomValues` is missing. A call throws a `RangeError` when a bound is not finite, `lower` is greater than `upper`, or the half-open range is empty.

## Related

- [`randomNumber`](../random-number/random-number.md) Returns a float in the range.
- [`randomIntegerSecure`](../random-integer-secure/random-integer-secure.md) Returns a uniform integer using `crypto.getRandomValues`.
