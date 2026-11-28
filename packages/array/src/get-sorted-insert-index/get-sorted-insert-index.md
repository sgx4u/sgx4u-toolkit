# `getSortedInsertIndex`

Returns the lowest index at which `value` can be inserted while keeping ascending order. Equal values land on the leftmost match. The array is assumed sorted ascending, with nullish keys and `NaN` last. The result is from `0` through `array.length`.

A function `by` is called with the item, index `0`, and a one-element array. The searched value is read the same way.

## Import

```ts
import {
    getSortedInsertIndex,
    type GetSortedInsertIndexArgumentsType,
} from "@sgx4u/array";
```

## Signature

```ts
function getSortedInsertIndex<Item>(
    getSortedInsertIndexArguments: GetSortedInsertIndexArgumentsType<Item>,
): number | undefined;
```

## Parameters

### `array`

- **Type:** `readonly Item[]`
- **Default:**
- **Meaning:** A sorted array. It is not mutated.

### `value`

- **Type:** `Item`
- **Default:**
- **Meaning:** The value to place.

### `by`

- **Type:** `IterateeType<Item>`
- **Default:** the item
- **Meaning:** Property key or function.

### `locale`

- **Type:** `string | readonly string[]`
- **Default:** the runtime locale
- **Meaning:** Use the locale the array was sorted with.

### `numeric`

- **Type:** `boolean`
- **Default:** `false`
- **Meaning:** When `true`, number-like strings compare as numbers.

## Examples

```ts
getSortedInsertIndex({ array: [1, 2, 2, 3], value: 2 });
// 1
```

## Edge cases

- A non-array `array` returns `undefined`. `null`, `{}`, a string, a `Uint8Array`, a `Set`, and a generator return `undefined`.
- An invalid `by` throws `TypeError`. A non-boolean `numeric` throws `TypeError`. An invalid locale throws `RangeError`. These are checked before `array`.
- An empty array returns `0`. Holes are read as `undefined`.
- `nulls` is `"last"` and the direction is ascending. A search of an array sorted with different options will not land in the right place.
