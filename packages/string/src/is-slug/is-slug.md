# `isSlug`

Reports whether `value` is a slug.

## Import

```ts
import { isSlug } from "@sgx4u/string";
```

## Signature

```ts
function isSlug(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
isSlug("value");
// true
```

## Edge cases

A non-string returns `false`.

