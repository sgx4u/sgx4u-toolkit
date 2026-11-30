# `getPercentageChange`

Returns `100 * (to - from) / from`. A `from` of zero returns `undefined`.

## Import

```ts
import { getPercentageChange } from "@sgx4u/number";
```

## Signature

```ts
function getPercentageChange(
    getPercentageChangeArguments: GetPercentageChangeArgumentsType,
): number | undefined;
```

## Parameters

### `from`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The starting number. Zero returns `undefined`.

### `to`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The ending number.

## Examples

```ts
getPercentageChange({ from: 50, to: 75 });
// 50
```

## Edge cases

The function does not throw for the inputs described above.

## Related

- [`getPercentage`](../get-percentage/get-percentage.md) Returns `100 * part / whole`, so a quarter of a whole is `25`.
