# `getModes`

Returns every finite value with the highest frequency, sorted ascending. An empty list or a non-finite value returns an empty list.

## Import

```ts
import { getModes } from "@sgx4u/number";
```

## Signature

```ts
function getModes(values: readonly number[]): number[];
```

## Parameters

### `values`

- **Type:** `readonly number[]`
- **Required:** yes
- **Default:**
- **Meaning:** The numbers to combine. The list is not mutated.

## Examples

```ts
getModes([1, 1, 2, 2, 3]);
// [1, 2]
```

## Edge cases

The function does not throw for the inputs described above.

## Related

- [`getMode`](../get-mode/get-mode.md) Returns the unique most frequent finite value.
