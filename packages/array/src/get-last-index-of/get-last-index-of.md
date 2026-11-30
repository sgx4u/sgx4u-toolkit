# `getLastIndexOf`

Returns the last index of `value`, searching backward.

## Import

```ts
import { getLastIndexOf, type GetLastIndexOfArgumentsType } from "@sgx4u/array";
```

## Signature

```ts
function getLastIndexOf<Item>(
    getLastIndexOfArguments: GetLastIndexOfArgumentsType<Item>,
): number | undefined;
```

## Parameters

### `array`

- **Type:** `readonly Item[]`
- **Required:** yes
- **Default:**
- **Meaning:** The array to search. A non-array returns `undefined`.

### `value`

- **Type:** `Item`
- **Required:** yes
- **Default:**
- **Meaning:** The value to find.

### `equals`

- **Type:** `EqualsType<Item>`
- **Required:** no
- **Default:** SameValueZero
- **Meaning:** Compares `(item, value)`. A non-function throws.

### `fromIndex`

- **Type:** `number`
- **Required:** no
- **Default:** The last index.
- **Meaning:** Start of the backward search.

## Examples

```ts
getLastIndexOf({ array: [1, 2, 1, 2], value: 1 });
// 2
getLastIndexOf({ array: [1, 0, -0], value: 0 });
// 2
getLastIndexOf({ array: [1, 2, 1, 2], value: 2, fromIndex: 100 });
// 3
getLastIndexOf({ array: [1, 2, 3], value: 1, fromIndex: -10 });
// undefined
```

## Edge cases

Comparison is SameValueZero unless `equals` is set: `NaN` matches `NaN`, and `-0` matches `0`. `fromIndex` defaults to the last index. A negative index counts from the end. An index past the end starts at the last index. An index that falls before the start, or a non-integer, returns `undefined`. A missing match returns `undefined`, not `-1`. The array is not mutated.

When no match, or an empty array, the result is `undefined`. When a match at index `0`, the result is `0`. When `NaN`, the result is the last `NaN` index. When `-0` and `0` with the default equality, the result is a match. When `equals: Object.is` for `-0` and `0`, the result is `undefined`. When `fromIndex` past the end, the result is search from the last index. When `fromIndex` before the start, the result is `undefined`. When a non-integer `fromIndex`, the result is `undefined`. When `null`, `{}`, `"text"`, a typed array, a `Set`, a generator, the result is `undefined`.

A non-function `equals` throws `TypeError` before the array is checked.
