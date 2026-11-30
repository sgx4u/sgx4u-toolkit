# `isJWT`

Reports whether `value` has the three-part shape of a JSON Web Token.

## Import

```ts
import { isJWT } from "@sgx4u/string";
```

## Signature

```ts
function isJWT(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
isJWT("value");
// false
```

## Edge cases

A non-string returns `false`.

