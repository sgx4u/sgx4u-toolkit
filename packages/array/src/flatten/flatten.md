# `flatten`

Flattens nested arrays by `depth` levels and returns a new array.

## Import

```ts
import { flatten } from "@sgx4u/array";
```

## Signature

```ts
function flatten(array: readonly unknown[]): unknown[];
function flatten(flattenArguments: FlattenArgumentsType): unknown[] | undefined;
```

## Parameters

### `array`

- **Type:** `readonly Item[]`
- **Required:** yes
- **Default:**
- **Meaning:** Source array. A bare array uses depth `1`.

### `depth`

- **Type:** `number`
- **Required:** no
- **Default:** `1`
- **Meaning:** How many levels of arrays to open. `0` copies the array.

## Examples

```ts
flatten([1, [2, [3]], 4]);
// [1, 2, [3], 4]
flatten({ array: [1, [2, [3]]], depth: 2 });
// [1, 2, 3]
flatten({ array: [1, [2]], depth: 0 });
// [1, [2]]
```

## Edge cases

Pass a bare array to open one level, or `{ array, depth }`. Only arrays are opened. A string, a `Set`, a typed array, or another iterable stays as one item.

Opens nested arrays and returns a new array. The input is not mutated.

`null`, a string, or another non-object returns `undefined`. An arguments object whose `array` is `{}`, a typed array, a `Set`, or a generator returns `undefined`. `depth` of `0` returns a shallow copy. Nested arrays keep their references. A present `depth` that is not a finite integer greater than or equal to `0` throws. A non-number is `TypeError`. A negative or fractional number is `RangeError`. The check runs even when `array` is invalid. An empty array returns a new `[]`. A hole becomes `undefined`. Chunks from `chunk` flatten back to the original items at depth `1`. The input is not mutated.
