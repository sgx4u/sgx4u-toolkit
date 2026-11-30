# `randomInteger`

Returns an integer in the range. `includeUpper` defaults to `true`. Not cryptographically secure. Pass `random` to supply a float in `[0, 1)`. A span wider than 2^52 may read `random` more than once so every integer in the span can appear.

## Import

```ts
import { randomInteger } from "@sgx4u/number";
```

## Signature

```ts
function randomInteger(
    randomIntegerArguments: RandomIntegerArgumentsType,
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

### `random`

- **Type:** `() => number`
- **Required:** no
- **Default:** `Math.random`
- **Meaning:** Source of a float in `[0, 1)`.

## Examples

```ts
randomInteger({ lower: 1, upper: 6, random: () => 0 });
// 1
```

## Edge cases

A call throws a `RangeError` when the bounds are not integers, the range is empty, the span is not a safe integer, or `random` returns a value outside `[0, 1)`. A span of 2^52 or less reads `random` once. A wider span reads it again when the first draw falls in the leftover above a multiple of the span.

## Related

- [`randomIntegerSecure`](../random-integer-secure/random-integer-secure.md) Returns a uniform integer using `crypto.getRandomValues`.
- [`randomNumber`](../random-number/random-number.md) Returns a float in the range.
