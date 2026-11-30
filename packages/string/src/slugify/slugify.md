# `slugify`

Builds a slug from letters and digits.

## Import

```ts
import { slugify } from "@sgx4u/string";
```

## Signature

```ts
function slugify(value: string): string;
function slugify(options: SlugifyOptionsType): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Text to turn into a slug.

### `separator`

- **Type:** `string`
- **Required:** no
- **Default:** `"-"`
- **Meaning:** Text inserted for each run of characters that are not letters or digits. An empty separator is rejected.

### `lowerCase`

- **Type:** `boolean`
- **Required:** no
- **Default:** true
- **Meaning:** When `true`, the slug is lowercased with the English locale.

### `maximumLength`

- **Type:** `number`
- **Required:** no
- **Default:**
- **Meaning:** Maximum number of graphemes kept from the start of the slug. When omitted, the slug is not shortened. `0` produces an empty slug. A negative length is rejected. The slice never cuts a grapheme, and a trailing separator left by the slice is removed.

## Examples

```ts
slugify("Hello, World!");
// "hello-world"
```

## Edge cases

An empty separator throws `RangeError`. A negative or non-integer `maximumLength` also throws `RangeError`. An option with the wrong type throws `TypeError`. The result is idempotent.

## Related

- [`slugifyTransliterated`](../slugify-transliterated/slugify-transliterated.md) Builds a slug after transliteration.
- [`transliterate`](../transliterate-text/transliterate.md) Maps letters to Latin and does not build a slug.
- [`removeDiacritics`](../remove-diacritics/remove-diacritics.md) Removes marks and maps a few Latin letters.
