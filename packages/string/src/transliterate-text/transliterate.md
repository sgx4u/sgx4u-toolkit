# `transliterate`

Maps `value` to Latin letters.

## Import

```ts
import { transliterate } from "@sgx4u/string/transliterate";
```

## Signature

```ts
function transliterate(value: string): string | undefined;
function transliterate(options: TransliterateOptionsType): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text to map to Latin letters.

### `locale`

- **Type:** `LocaleArgumentType`
- **Required:** no
- **Default:** The runtime locale, read on each call.
- **Meaning:** Locale that selects extra orthography. A German tag (`de`) maps `ä`, `ö`, `ü`, and `ß` to `ae`, `oe`, `ue`, and `ss`.

## Examples

```ts
transliterate("Привет"); // "Privet"
```

## Edge cases

A non-string returns `undefined`. Characters outside the shipped tables are kept.

## Related

- [`slugify`](../slugify/slugify.md) Builds a slug without the transliteration tables.
- [`slugifyTransliterated`](../slugify-transliterated/slugify-transliterated.md) Builds a slug after transliteration.
- [`removeDiacritics`](../remove-diacritics/remove-diacritics.md) Removes marks and maps a few Latin letters.

