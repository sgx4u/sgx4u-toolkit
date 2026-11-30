# `getTail`

Returns every item except the first.

## Import

```ts
import { getTail } from "@sgx4u/array";
```

## Signature

```ts
function getTail<Item>(array: readonly Item[]): Item[] | undefined;
```

## Parameters

### `array`

- **Type:** `readonly Item[]`
- **Required:** yes
- **Default:**
- **Meaning:** The array to copy from. A non-array returns `undefined`.

## Examples

```ts
getTail([1, 2, 3]);
// [2, 3]
getTail([1]);
// []
getTail([]);
// []
getTail(null);
// undefined
```

## Edge cases

Returns every item except the first, in a new dense array. An empty array and a one-item array return a new empty array. A non-array returns `undefined`. Holes become `undefined`. The input is not mutated.

When `[]`, `[1]`, the result is a new `[]`. When `[1, 2, 3]`, the result is `[2, 3]`, a new array. When a sparse array, the result is holes become `undefined`. When `null`, `{}`, `"text"`, the result is `undefined`. When `new Uint8Array([1])`, `new Set([1])`, a generator, the result is `undefined`.

The result is never the input array.
