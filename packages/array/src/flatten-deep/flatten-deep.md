# `flattenDeep`

Flattens nested arrays until none remain.

## Import

```ts
import { flattenDeep } from "@sgx4u/array";
```

## Signature

```ts
function flattenDeep(array: readonly unknown[]): unknown[];
```

A non-array argument returns `undefined`.

## Parameters

### `array`

- **Type:** `readonly unknown[]`
- **Required:** yes
- **Default:**
- **Meaning:** Source array. Nested arrays are opened completely.

## Examples

```ts
flattenDeep([1, [2, [3, [4]]], 5]);
// [1, 2, 3, 4, 5]
flattenDeep([new Set([1]), [2]]);
// [Set { 1 }, 2]
flattenDeep([]);
// []
```

## Edge cases

Only arrays are opened. A `Set`, a string, a typed array, or another iterable stays as one item. Pass the array itself, not an arguments object.

Opens nested arrays until none remain and returns a new array. The input is not mutated.

`null`, `{}`, a string, a typed array, a `Set`, or a generator returns `undefined`. An empty array returns a new `[]`. A hole becomes `undefined`. The input is not mutated. Nested arrays are not mutated. An array that is already an ancestor is not opened again, so a cycle does not loop. That back-reference is omitted. A nested array that is not an ancestor is opened each time it appears.
