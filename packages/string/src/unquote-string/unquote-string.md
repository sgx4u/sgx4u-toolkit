# `unquoteString`

Removes one matching surrounding quote pair and unescapes it.

## Import

```ts
import { unquoteString } from "@sgx4u/string";
```

## Signature

```ts
function unquoteString(value: string): string | undefined;
function unquoteString(options: UnquoteStringOptionsType): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

### `style`

- **Type:** `QuoteStyleType`
- **Required:** no
- **Default:** Any matching pair of `"`, `'`, or a backtick.
- **Meaning:** Which quote to remove.

## Examples

```ts
unquoteString('"a"');
// "a"
```

## Edge cases

A string that is not wrapped is returned unchanged. A non-string returns `undefined`. Throws `RangeError` when `style` is unknown. Throws `TypeError` when `style` is present and is not a string.

## Related

- [`quoteString`](../quote-string/quote-string.md) Adds a quote pair.
