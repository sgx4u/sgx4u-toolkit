# `isEAN`

Reports whether `value` is an EAN-8 or EAN-13 code.

## Import

```ts
import { isEAN } from "@sgx4u/string";
```

## Signature

```ts
function isEAN(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
isEAN("value");
// false
```

## Edge cases

A non-string returns `false`.

