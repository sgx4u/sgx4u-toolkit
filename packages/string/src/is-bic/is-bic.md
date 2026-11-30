# `isBIC`

Reports whether `value` is a BIC, also called a SWIFT code.

## Import

```ts
import { isBIC } from "@sgx4u/string";
```

## Signature

```ts
function isBIC(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
isBIC("value");
// false
```

## Edge cases

A non-string returns `false`.

