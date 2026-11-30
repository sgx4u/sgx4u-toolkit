# `isBase32`

Reports whether `value` is RFC 4648 Base32.

## Import

```ts
import { isBase32 } from "@sgx4u/string";
```

## Signature

```ts
function isBase32(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
isBase32("value");
// true
```

## Edge cases

A non-string returns `false`.

