# `setAt`

Replaces the item at an index and returns a new array, like `Array#with`. The input is not mutated. A function value is stored and is not called.

## Import

```ts
import { setAt } from "@sgx4u/array";
```

## Signature

```ts
function setAt<Item>(
    setAtArguments: SetAtArgumentsType<Item>,
): Item[] | undefined;
```

## Parameters

### `array`

- **Type:** `readonly Item[]`
- **Meaning:** Source array.

### `index`

- **Type:** `number`
- **Meaning:** Index to replace. A negative index counts from the end.

### `value`

- **Type:** `Item`
- **Meaning:** Value to store.

## Examples

```ts
setAt({ array: [1, 2, 3], index: 1, value: 9 }); // [1, 9, 3]
setAt({ array: [1, 2, 3], index: -1, value: 9 }); // [1, 2, 9]
```

## Edge cases

- `null`, `{}`, a string, a typed array, a `Set`, or a generator returns `undefined`.
- A non-integer index, or an index outside the array, returns `undefined`.
- An empty array has no index to replace.
- A function `value` is stored. `updateAt` would call that function instead.
- A frozen array is not mutated. The result is a new array.
- A hole in the source becomes `undefined` in the result.
