# `escapeJavaScriptString`

Escapes `value` so it can sit inside a JavaScript or JSON string literal.

## Import

```ts
import { escapeJavaScriptString } from "@sgx4u/string";
```

## Signature

```ts
function escapeJavaScriptString(value: unknown): string | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
escapeJavaScriptString('a"b');
// "a\\\"b"
```

## Edge cases

Line separators U+2028 and U+2029 are written as unicode escapes.

