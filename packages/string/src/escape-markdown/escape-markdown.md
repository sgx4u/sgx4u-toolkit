# `escapeMarkdown`

Escapes ASCII punctuation so CommonMark renders the text literally.

## Import

```ts
import { escapeMarkdown } from "@sgx4u/string";
```

## Signature

```ts
function escapeMarkdown(value: unknown): string | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
escapeMarkdown("*hi*");
// "\\*hi\\*"
```

## Edge cases

Letters and digits are left unchanged.

