# `unwrapText`

Joins wrapped lines back into paragraphs.

## Import

```ts
import { unwrapText } from "@sgx4u/string";
```

## Signature

```ts
function unwrapText(value: unknown): string | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** Wrapped text. A non-string returns `undefined`.

## Examples

```ts
unwrapText("hello\nworld");
// "hello world"
```

## Edge cases

A non-string returns `undefined`.

## Related

- [`wrapText`](../wrap-text/wrap-text.md) Breaks text onto lines.

