# `getPercentage`

Returns `100 * part / whole`, so a quarter of a whole is `25`. A whole of zero returns `undefined`.

## Import

```ts
import { getPercentage } from "@sgx4u/number";
```

## Signature

```ts
function getPercentage(
    getPercentageArguments: GetPercentageArgumentsType,
): number | undefined;
```

## Parameters

### `part`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The portion of `whole`.

### `whole`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The total that `part` is compared with. Zero returns `undefined`.

## Examples

```ts
getPercentage({ part: 1, whole: 4 });
// 25
```

## Edge cases

The function does not throw for the inputs described above.

## Related

- [`getPercentageChange`](../get-percentage-change/get-percentage-change.md) Returns `100 * (to - from) / from`.
- [`applyPercentage`](../apply-percentage/apply-percentage.md) Returns `value * (percent / 100)`.
