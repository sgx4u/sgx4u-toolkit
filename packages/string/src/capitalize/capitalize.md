# `capitalize`

Uppercases the first grapheme of `value`.

## Import

```ts
import { capitalize } from "@sgx4u/string";
```

## Signature

```ts
function capitalize(value: string): string | undefined;
function capitalize(options: CapitalizeOptionsType): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

### `locale`

- **Type:** `LocaleArgumentType`
- **Required:** no
- **Default:** The runtime locale, read on each call.
- **Meaning:** Locale passed to casing.

### `restToLowerCase`

- **Type:** `boolean`
- **Required:** no
- **Default:** true
- **Meaning:** Lowercase everything after the first grapheme.

## Examples

```ts
capitalize("hello");
// "Hello"
```

## Edge cases

An empty string stays empty. The first grapheme of an emoji string is the emoji. Throws `TypeError` when an option has the wrong type. Throws `RangeError` when `locale` is empty.

## Related

- [`uncapitalize`](../uncapitalize/uncapitalize.md) Lowercases the first grapheme.
- [`isCapitalized`](../is-capitalized/is-capitalized.md) Reports whether the first grapheme is uppercase.
