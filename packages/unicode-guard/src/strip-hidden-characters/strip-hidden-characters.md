# `stripHiddenCharacters`

Returns `text` with hidden characters removed.

## Import

```ts
import { stripHiddenCharacters } from "@sgx4u/unicode-guard";
```

## Signature

```ts
function stripHiddenCharacters(
    text: string,
    options?: StripHiddenCharactersOptions,
): string;
```

## Parameters

### `text`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text to strip.

### `keep`

- **Type:** `KeepPolicy`
- **Required:** no
- **Default:** the `KeepPolicy` defaults
- **Meaning:** Same exceptions as `guardText`.

### `normalize`

- **Type:** `"NFC" | "NFKC" | false`
- **Required:** no
- **Default:** `false`
- **Meaning:** Applied after the hidden characters are removed.

## Examples

```ts
stripHiddenCharacters("a\u200Bb");
// "ab"
```

## Edge cases

Text with no hidden characters is returned unchanged. Stripping again returns the same string. A non-string `text`, a non-object `options`, or an unknown `normalize` throws `TypeError`.

## Related

- [`guardText`](../guard-text/guard-text.md) also returns the report.
- [`findHiddenCharacters`](../find-hidden-characters/find-hidden-characters.md) lists the characters this function removes.
- [`stripUnregisteredIdeographicVariations`](../ideographic-variation/strip-unregistered-ideographic-variations/strip-unregistered-ideographic-variations.md) removes VS17 through VS256 that are not registered for the ideograph before them.
