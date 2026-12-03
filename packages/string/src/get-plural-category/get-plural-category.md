# `getPluralCategory`

Returns the `Intl.PluralRules` category for a count.

## Import

```ts
import { getPluralCategory } from "@sgx4u/string";
```

## Signature

```ts
function getPluralCategory(
    options: GetPluralCategoryOptionsType,
): Intl.LDMLPluralRule | undefined;
```

## Parameters

### `count`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** How many units to use.

### `locale`

- **Type:** `LocaleArgumentType`
- **Required:** no
- **Default:** The runtime locale, read on each call.
- **Meaning:** Locale passed to `Intl.PluralRules`. When omitted, the runtime locale is used.

### `type`

- **Type:** `PluralCategoryType`
- **Required:** no
- **Default:** `"cardinal"`
- **Meaning:** Cardinal categories answer "how many". Ordinal categories answer "which position".

## Examples

```ts
getPluralCategory({ count: 1, locale: "en" });
// "one"
```

## Edge cases

`NaN` returns `undefined` and does not throw. Throws `RangeError` when `type` is not `"cardinal"` or `"ordinal"`, or a provided locale is empty. Throws `TypeError` when `type` or `locale` is present and has the wrong type.

## Related

- [`pluralize`](../pluralize/pluralize.md) Returns the plural for a count.
- [`singularize`](../singularize/singularize.md) Returns the singular.
- [`isPlural`](../is-plural/is-plural.md) Reports whether a noun is plural.
- [`isSingular`](../is-singular/is-singular.md) Reports whether a noun is singular.
