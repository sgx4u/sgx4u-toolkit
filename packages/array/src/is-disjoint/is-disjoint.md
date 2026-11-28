# `isDisjoint`

Reports whether two arrays share no item. Empty arrays are disjoint. `[NaN]` and `[NaN]` are not disjoint, because `NaN` matches `NaN`. The function never throws.

## Import

```ts
import { isDisjoint, type IsDisjointArgumentsType } from "@sgx4u/array";
```

## Signature

```ts
function isDisjoint<Item>(
    isDisjointArguments: IsDisjointArgumentsType<Item>,
): boolean;
```

## Parameters

### `first`

- **Type:** `readonly Item[]`
- **Default:**
- **Meaning:** The first array.

### `second`

- **Type:** `readonly Item[]`
- **Default:**
- **Meaning:** The second array.

### `equals`

- **Type:** `EqualsType<Item>`
- **Default:** SameValueZero
- **Meaning:** An invalid value makes the result `false`.

## Examples

```ts
isDisjoint({ first: [1, 2], second: [3, 4] });
// true
```

## Edge cases

- `null`, `{}`, a string, a `Uint8Array`, a `Set`, and a generator return `false`.
- Either side not being an array returns `false`. A non-function `equals` returns `false`.
- `-0` and `0` count as the same item. Holes are `undefined`.
- The inputs are not mutated.
