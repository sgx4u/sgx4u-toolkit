# `createBigIntRange`

Creates the half-open bigint sequence `[start, end)`. `step` defaults to `1n`. A sequence longer than 1000000 throws.

## Import

```ts
import { createBigIntRange } from "@sgx4u/number";
```

## Signature

```ts
function createBigIntRange(
    createBigIntRangeArguments: CreateBigIntRangeArgumentsType,
): bigint[];
```

## Parameters

### `start`

- **Type:** `bigint`
- **Required:** yes
- **Default:**
- **Meaning:** First value of the half-open sequence.

### `end`

- **Type:** `bigint`
- **Required:** yes
- **Default:**
- **Meaning:** End of the half-open sequence. Not included.

### `step`

- **Type:** `bigint`
- **Required:** no
- **Default:** `1n`
- **Meaning:** Distance between successive values.

## Examples

```ts
createBigIntRange({ start: 0n, end: 3n });
// [0n, 1n, 2n]
```

## Edge cases

A call throws a `RangeError` when `step` is `0n`, has the wrong sign, or the sequence is longer than 1000000.

## Related

- [`createRange`](../create-range/create-range.md) Creates the half-open sequence `[start, end)`.
