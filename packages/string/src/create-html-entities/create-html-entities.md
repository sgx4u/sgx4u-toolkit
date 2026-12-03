# `createHTMLEntities`

Returns escape and unescape functions bound to one entity level.

## Import

```ts
import { createHTMLEntities } from "@sgx4u/string/html-entities";
```

## Signature

```ts
function createHTMLEntities(
    config: HTMLEntitiesConfigType = {},
): HTMLEntitiesToolkitType;
```

## Parameters

### `locale`

- **Type:** `string | readonly string[]`
- **Required:** no
- **Default:** the runtime locale
- **Meaning:** Locale passed to `Intl` and to locale casing.

### `unit`

- **Type:** `StringUnitType`
- **Required:** no
- **Default:** `"grapheme"`
- **Meaning:** Unit for length, slice, pad, mask, and distance helpers.

### `keepConsecutiveUppercase`

- **Type:** `boolean`
- **Required:** no
- **Default:** false
- **Meaning:** When `true`, an acronym such as `ID` or `XML` stays in uppercase in camel, pascal, train, and pascal-snake output.

### `mergeAmbiguousCharacters`

- **Type:** `boolean`
- **Required:** no
- **Default:** false
- **Meaning:** When `true`, a letter and a neighboring digit stay in one word, and separators between those runs are dropped. `V1.2` becomes `v12`.

### `titleCaseStyle`

- **Type:** `TitleCaseStyleType`
- **Required:** no
- **Default:** `"capitalize-every-word"`
- **Meaning:** Small-word style used by `toTitleCase`.

### `smallWords`

- **Type:** `readonly string[]`
- **Required:** no
- **Default:**
- **Meaning:** Small words kept lowercase by `toTitleCase`, compared case-insensitively. When omitted, the list for `titleCaseStyle` is used.

### `slugifySeparator`

- **Type:** `string`
- **Required:** no
- **Default:** `"-"`
- **Meaning:** Separator inserted by `slugify`.

### `slugifyLowerCase`

- **Type:** `boolean`
- **Required:** no
- **Default:** true
- **Meaning:** When `true`, `slugify` lowercases the result.

### `truncationOmission`

- **Type:** `string`
- **Required:** no
- **Default:** `"\u2026"`
- **Meaning:** Text inserted by truncation helpers.

### `truncationLocation`

- **Type:** `TruncationLocationType`
- **Required:** no
- **Default:** `"end"`
- **Meaning:** Where truncation keeps the original text.

### `maskCharacter`

- **Type:** `string`
- **Required:** no
- **Default:** `"*"`
- **Meaning:** Character used by the mask helpers. The first grapheme is used.

### `unmaskedStartLength`

- **Type:** `number`
- **Required:** no
- **Default:** 0
- **Meaning:** Units left visible at the start of `maskString`.

### `unmaskedEndLength`

- **Type:** `number`
- **Required:** no
- **Default:** 0
- **Meaning:** Units left visible at the end of `maskString` and `maskCreditCard`.

### `collatorSensitivity`

- **Type:** `CollatorSensitivityType`
- **Required:** no
- **Default:** `"variant"`
- **Meaning:** Collator sensitivity for `equalsString` and `compareStrings`.

### `numericCollation`

- **Type:** `boolean`
- **Required:** no
- **Default:** false
- **Meaning:** When `true`, comparison uses numeric collation.

### `normalizeForm`

- **Type:** `UnicodeFormType`
- **Required:** no
- **Default:** `"NFC"`
- **Meaning:** Normalization form used by `normalizeUnicode` and `equalsNormalized`.

### `wordsPerMinute`

- **Type:** `number`
- **Required:** no
- **Default:** 200
- **Meaning:** Words per minute used by `getReadingTime`.

### `templatePattern`

- **Type:** `"curly" | "double-curly"`
- **Required:** no
- **Default:** `"curly"`
- **Meaning:** Placeholder style used by `interpolate`. `"curly"` matches `{name}`. `"double-curly"` matches `{{name}}`.

### `level`

- **Type:** `HtmlEntityLevelType`
- **Required:** no
- **Default:** `"html5"`
- **Meaning:** Level bound into both functions. A call can still pass its own `level`.

## Examples

```ts
createHTMLEntities({ level: "xml" }).escapeHTMLEntities("'"); // "&apos;"
```

## Edge cases

An unknown config key throws `RangeError`. Throws `TypeError` when `config` is not an object, or `level` is not a string.

## Related

- [`createString`](../create-string/create-string.md) Binds defaults for the root functions.
- [`createTransliterate`](../create-transliterate/create-transliterate.md) Binds defaults for transliteration.
