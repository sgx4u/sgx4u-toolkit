# `isISBN`

Reports whether `value` is an ISBN-10 or ISBN-13.

## Import

```ts
import { isISBN } from "@sgx4u/string";
```

## Signature

```ts
function isISBN(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
isISBN("value");
// false
```

## Edge cases

A non-string returns `false`.

