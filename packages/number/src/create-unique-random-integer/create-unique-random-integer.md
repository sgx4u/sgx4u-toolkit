# `createUniqueRandomInteger`

Returns a function that yields each integer in the range once, then starts again. Not cryptographically secure.

## Import

```ts
import { createUniqueRandomInteger } from "@sgx4u/number";
```

## Signature

```ts
function createUniqueRandomInteger(
    createUniqueRandomIntegerArguments: CreateUniqueRandomIntegerArgumentsType,
): () => number;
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
const nextInteger = createUniqueRandomInteger({
    lower: 1,
    upper: 1,
    random: () => 0,
});
nextInteger();
// 1
```

## Edge cases

A call throws a `RangeError` when the bounds are not integers, the range is empty, the span is not a safe integer or is longer than 1000000, or `random` returns a value outside `[0, 1)`.

## Related

- [`randomInteger`](../random-integer/random-integer.md) Returns an integer in the range.
