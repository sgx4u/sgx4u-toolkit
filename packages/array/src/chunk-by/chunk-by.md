# `chunkBy`

Splits an array where the `by` result changes.

## Import

```ts
import { chunkBy, type ChunkByArgumentsType } from "@sgx4u/array";
```

## Signature

```ts
function chunkBy<Item>(
    chunkByArguments: ChunkByArgumentsType<Item>,
): Item[][] | undefined;
```

## Parameters

### `array`

- **Type:** `readonly Item[]`
- **Required:** yes
- **Default:**
- **Meaning:** Items to split.

### `by`

- **Type:** `IterateeType<Item>`
- **Required:** yes
- **Default:**
- **Meaning:** Property key or function. `NaN` matches `NaN`, and `-0` matches `0`.

## Examples

```ts
chunkBy({ array: [1, 1, 2, 2, 1], by: (item) => item });
// [[1, 1], [2, 2], [1]]
```

## Edge cases

`by` receives the item, its index, and the source array. A property key reads that property. `null` and `undefined` items produce `undefined` instead of throwing.

Consecutive items whose keys match under SameValueZero stay in one group. A later repeat of an earlier key starts a new group.

`null`, a string, and any other non-object return `undefined`. A non-array `array` returns `undefined` when `by` is a valid iteratee. A missing or invalid `by` throws `TypeError`, even when `array` is also invalid. Holes are passed to `by` as `undefined`. The input is not mutated.
