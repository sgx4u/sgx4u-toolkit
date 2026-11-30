# `randomIntegerSecure`

Returns a uniform integer using `crypto.getRandomValues`.

## Import

```ts
import { randomIntegerSecure } from "@sgx4u/number";
```

## Signature

```ts
function randomIntegerSecure(
    randomIntegerSecureArguments: RandomIntegerSecureArgumentsType,
): number;
```

## Parameters

### `lower`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** Inclusive lower bound. Must be an integer.

### `upper`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** Upper bound. Included when `includeUpper` is true.

### `includeUpper`

- **Type:** `boolean`
- **Required:** no
- **Default:** `true`
- **Meaning:** Whether `upper` is a possible result.

## Examples

```ts
randomIntegerSecure({ lower: 10, upper: 12 });
// 11
```

## Edge cases

A call throws a `TypeError` when `crypto.getRandomValues` is missing. A call throws a `RangeError` when the bounds are not integers, the range is empty, or the span is not a safe integer.

## Related

- [`randomInteger`](../random-integer/random-integer.md) Returns an integer in the range.
- [`randomNumberSecure`](../random-number-secure/random-number-secure.md) Returns a float in the range using `crypto.getRandomValues`.
