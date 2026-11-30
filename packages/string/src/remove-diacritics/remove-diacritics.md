# `removeDiacritics`

Removes diacritics and maps a few Latin letters to ASCII.

## Import

```ts
import { removeDiacritics } from "@sgx4u/string";
```

## Signature

```ts
function removeDiacritics(value: unknown): string | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
removeDiacritics("café");
// "cafe"
```

## Edge cases

A non-string returns `undefined`.

## Related

- [`slugify`](../slugify/slugify.md) Builds a slug without the transliteration tables.
- [`slugifyTransliterated`](../slugify-transliterated/slugify-transliterated.md) Builds a slug after transliteration.
- [`transliterate`](../transliterate-text/transliterate.md) Maps letters to Latin and does not build a slug.

