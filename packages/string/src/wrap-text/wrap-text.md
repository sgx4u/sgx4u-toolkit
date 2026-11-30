# `wrapText`

Wraps `value` onto lines of at most `maximumWidth` display columns.

## Import

```ts
import { wrapText } from "@sgx4u/string";
```

## Signature

```ts
function wrapText(options: WrapTextOptionsType): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Text to wrap. A non-string returns `undefined`.

### `maximumWidth`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The maximum display width of a line, including `indent`.

### `breakLongWords`

- **Type:** `boolean`
- **Required:** no
- **Default:** true
- **Meaning:** Split a word that is wider than the line. A single grapheme is never split.

### `newline`

- **Type:** `string`
- **Required:** no
- **Default:** `"\n"`
- **Meaning:** Separator between wrapped lines.

### `indent`

- **Type:** `string`
- **Required:** no
- **Default:** `""`
- **Meaning:** Prefix on every line, including the first.

## Examples

```ts
wrapText({ value: "hello world", maximumWidth: 8 });
// "hello\nworld"
```

## Edge cases

`maximumWidth` less than 1 throws `RangeError`. An option with the wrong type throws `TypeError`.

## Related

- [`unwrapText`](../unwrap-text/unwrap-text.md) Joins wrapped lines back into paragraphs.
