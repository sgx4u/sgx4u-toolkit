# `quoteString`

Wraps `value` in quotes and escapes that quote and backslashes inside it.

## Import

```ts
import { quoteString } from "@sgx4u/string";
```

## Signature

```ts
function quoteString(value: string): string | undefined;
function quoteString(options: QuoteStringOptionsType): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Text to quote. A non-string returns `undefined`.

### `style`

- **Type:** `QuoteStyleType`
- **Required:** no
- **Default:** `"double"`
- **Meaning:** `"double"`, `"single"`, or `"backtick"`.

## Examples

```ts
quoteString({ value: "a" });
// "\"a\""
```

## Edge cases

An unknown style throws `RangeError`. Throws `TypeError` when `style` is present and is not a string.

## Related

- [`unquoteString`](../unquote-string/unquote-string.md) Removes one matching quote pair.
