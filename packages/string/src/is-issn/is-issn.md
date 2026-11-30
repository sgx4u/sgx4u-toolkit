# `isISSN`

Reports whether `value` is an ISSN.

## Import

```ts
import { isISSN } from "@sgx4u/string";
```

## Signature

```ts
function isISSN(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
isISSN("value");
// false
```

## Edge cases

A non-string returns `false`.

