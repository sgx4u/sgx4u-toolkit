# `createSeededRandom`

Returns a deterministic generator for a numeric or string seed. The same seed produces the same sequence. Not for secrets.

## Import

```ts
import { createSeededRandom } from "@sgx4u/number";
```

## Signature

```ts
function createSeededRandom(
    createSeededRandomArguments: CreateSeededRandomArgumentsType,
): SeededRandomType;
```

## Parameters

### `seed`

- **Type:** `number | string`
- **Required:** yes
- **Default:**
- **Meaning:** Numeric or string seed. The same seed repeats the same sequence.

## Examples

```ts
const generator = createSeededRandom({ seed: 1 });
generator.randomInteger({ lower: 4, upper: 4 });
// 4
```

## Edge cases

A call throws a `RangeError` when `seed` is not a finite number or a string. A later `randomInteger` or `randomNumber` call throws for the same invalid ranges as those functions. `randomInteger` on a span wider than 2^52 reads the generator more than once per value.

## Related

- [`randomInteger`](../random-integer/random-integer.md) Returns an integer in the range.
- [`randomNumber`](../random-number/random-number.md) Returns a float in the range.
