# `createInclusiveRange`

Creates the closed sequence `[start, end]`. `end` is included when it lands on a step.

## Import

```ts
import { createInclusiveRange } from "@sgx4u/number";
```

## Signature

```ts
function createInclusiveRange(
    createInclusiveRangeArguments: CreateInclusiveRangeArgumentsType,
): number[];
```

## Parameters

### `start`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** First value of the closed sequence.

### `end`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** Last value of the closed sequence, when it lands on a step.

### `step`

- **Type:** `number`
- **Required:** no
- **Default:** `1`
- **Meaning:** Distance between successive values.

## Examples

```ts
createInclusiveRange({ start: 0, end: 2 });
// [0, 1, 2]
```

## Edge cases

A call throws a `RangeError` when `start`, `end`, or `step` is not finite, `step` is 0 or has the wrong sign, or the sequence is longer than 1000000.

## Related

- [`createRange`](../create-range/create-range.md) Creates the half-open sequence `[start, end)`.
