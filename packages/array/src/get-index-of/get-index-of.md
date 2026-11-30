# `getIndexOf`

Returns the first index of `value`, searching forward.

## Import

```ts
import { getIndexOf, type GetIndexOfArgumentsType } from "@sgx4u/array";
```

## Signature

```ts
function getIndexOf<Item>(
    getIndexOfArguments: GetIndexOfArgumentsType<Item>,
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
- **Default:** `0`
- **Meaning:** Start index. Negative values count from the end and clamp to `0`.

## Examples

```ts
getIndexOf({ array: [1, 2, 1], value: 1 });
// 0
getIndexOf({ array: [1, Number.NaN], value: Number.NaN });
// 1
getIndexOf({ array: [-0], value: 0 });
// 0
getIndexOf({ array: [1, 2, 1], value: 1, fromIndex: 1 });
// 2
```

## Edge cases

Returns the first index of `value`, searching forward from `fromIndex`. Comparison is SameValueZero unless `equals` is set: `NaN` matches `NaN`, and `-0` matches `0`. A negative `fromIndex` counts from the end and is clamped to `0`. A non-integer `fromIndex` returns `undefined`. A missing match returns `undefined`, not `-1`. The array is not mutated.

When no match, or an empty array, the result is `undefined`. When a match at index `0`, the result is `0`. When `NaN` searched with the default equality, the result is the `NaN` index. When `-0` searched as `0`, the result is a match. When `equals: Object.is` for `-0` and `0`, the result is `undefined`. When `fromIndex` before the start, the result is clamped to `0`. When a non-integer `fromIndex`, the result is `undefined`. When a hole, when searching for `undefined`, the result is that index. When `null`, `{}`, `"text"`, a typed array, a `Set`, a generator, the result is `undefined`.

`equals` is checked before `array`. A non-function throws `TypeError` even when `array` is not an array:

```text
getIndexOf: expected "equals" to be a function, but received "no".
```
