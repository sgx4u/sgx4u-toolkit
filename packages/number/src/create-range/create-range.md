# `createRange`

Creates the half-open sequence `[start, end)`. `start` defaults to 0 and `step` defaults to 1. Decimal steps use decimal arithmetic, so a step of `0.1` does not drift.

## Import

```ts
import { createRange } from "@sgx4u/number";
```

## Signature

```ts
function createRange(createRangeArguments: CreateRangeArgumentsType): number[];
```

## Parameters

### `start`

- **Type:** `number`
- **Required:** no
- **Default:** `0`
- **Meaning:** First value of the half-open sequence.

### `end`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** End of the half-open sequence. Not included.

### `step`

- **Type:** `number`
- **Required:** no
- **Default:** `1`
- **Meaning:** Distance between successive values.

## Examples

```ts
createRange({ end: 3 });
// [0, 1, 2]
```

## Edge cases

A call throws a `RangeError` when `start`, `end`, or `step` is not finite, `step` is 0 or has the wrong sign, or the sequence is longer than 1000000.

## Related

- [`createInclusiveRange`](../create-inclusive-range/create-inclusive-range.md) Creates the closed sequence `[start, end]`.
- [`createBigIntRange`](../create-big-int-range/create-big-int-range.md) Creates the half-open bigint sequence `[start, end)`.
