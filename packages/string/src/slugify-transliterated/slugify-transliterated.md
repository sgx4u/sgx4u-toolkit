# `slugifyTransliterated`

Builds a slug from the transliteration of `value`.

## Import

```ts
import { slugifyTransliterated } from "@sgx4u/string/transliterate";
```

## Signature

```ts
function slugifyTransliterated(value: string): string | undefined;
function slugifyTransliterated(
    options: SlugifyTransliteratedOptionsType,
): string | undefined;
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
- **Meaning:** Locale passed to transliteration and to lowercase. A German tag maps umlauts to two-letter spellings before the slug is built.

### `separator`

- **Type:** `string`
- **Required:** no
- **Default:** `"-"`
- **Meaning:** Text inserted between letter and digit runs.

### `lowerCase`

- **Type:** `boolean`
- **Required:** no
- **Default:** true
- **Meaning:** When `true`, the slug is lowercased after transliteration.

## Examples

```ts
slugifyTransliterated("Привет мир"); // "privet-mir"
```

## Edge cases

A `de` locale spells `Über` as `ueber`. Throws `TypeError` when an option has the wrong type. Throws `RangeError` when `locale` is empty.

## Related

- [`slugify`](../slugify/slugify.md) Builds a slug without the transliteration tables.
- [`transliterate`](../transliterate-text/transliterate.md) Maps letters to Latin and does not build a slug.
- [`removeDiacritics`](../remove-diacritics/remove-diacritics.md) Removes marks and maps a few Latin letters.
