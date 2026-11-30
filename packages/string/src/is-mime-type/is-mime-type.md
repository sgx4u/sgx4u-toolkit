# `isMimeType`

Reports whether `value` is a media type of `type/subtype`.

## Import

```ts
import { isMimeType } from "@sgx4u/string";
```

## Signature

```ts
function isMimeType(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
isMimeType("value");
// false
```

## Edge cases

A non-string returns `false`.

