# `getAbsolute`

Returns the absolute value of a finite number.

## Import

```ts
import { getAbsolute } from "@sgx4u/number";
```

## Signature

```ts
function getAbsolute(value: number): number | undefined;
```

## Parameters

### `value`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The value to read.

## Examples

```ts
getAbsolute(-4);
// 4
```

## Edge cases

Input the function cannot use returns `undefined`.

## Related

- [`getSign`](../get-sign/get-sign.md) Returns the sign of a finite number, including `-0`.
