# `collapseWhitespace`

Collapses each whitespace run to one ASCII space and trims the ends.

## Import

```ts
import { collapseWhitespace } from "@sgx4u/string";
```

## Signature

```ts
function collapseWhitespace(value: unknown): string | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
collapseWhitespace("  a   b  ");
// "a b"
```

## Edge cases

A non-string returns `undefined`.

