# `pluralize`

Returns the English singular or plural of a noun.

## Import

```ts
import { pluralize } from "@sgx4u/string";
```

## Signature

```ts
function pluralize(value: string): string;
function pluralize(options: PluralizeOptionsType): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** An English noun.

### `count`

- **Type:** `number`
- **Required:** no
- **Default:** 2
- **Meaning:** How many things the noun names. `1` returns the singular form. Every other finite number returns the plural form, including `0` and negative numbers.

### `locale`

- **Type:** `LocaleArgumentType`
- **Required:** no
- **Default:** `"en"`
- **Meaning:** An English language tag, such as `en` or `en-US`.

## Examples

```ts
pluralize("city");
// "cities"
```

## Edge cases

An unsupported locale such as `fr` throws `RangeError` so the caller does not get silent English. A non-number `count` throws `TypeError`. A non-finite `count` also throws `RangeError`.

## Related

- [`singularize`](../singularize/singularize.md) Returns the singular.
- [`isPlural`](../is-plural/is-plural.md) Reports whether a noun is plural.
- [`isSingular`](../is-singular/is-singular.md) Reports whether a noun is singular.
- [`getPluralCategory`](../get-plural-category/get-plural-category.md) Returns the `Intl.PluralRules` category.
