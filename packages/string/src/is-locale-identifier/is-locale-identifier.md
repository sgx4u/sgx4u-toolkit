# `isLocaleIdentifier`

Reports whether `value` is a locale identifier `Intl` accepts.

## Import

```ts
import { isLocaleIdentifier } from "@sgx4u/string";
```

## Signature

```ts
function isLocaleIdentifier(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
isLocaleIdentifier("value");
// true
```

## Edge cases

A non-string returns `false`.

