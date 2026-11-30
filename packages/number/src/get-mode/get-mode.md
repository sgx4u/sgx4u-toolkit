# `getMode`

Returns the unique most frequent finite value. An empty list or a tie returns `undefined`.

## Import

```ts
import { getMode } from "@sgx4u/number";
```

## Signature

```ts
function getMode(values: readonly number[]): number | undefined;
```

## Parameters

### `values`

- **Type:** `readonly number[]`
- **Required:** yes
- **Default:**
- **Meaning:** The numbers to combine. The list is not mutated.

## Examples

```ts
getMode([1, 2, 2, 3]);
// 2
```

## Edge cases

The function does not throw for the inputs described above.

## Related

- [`getModes`](../get-modes/get-modes.md) Returns every finite value with the highest frequency, sorted ascending.
