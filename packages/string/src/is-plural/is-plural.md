# `isPlural`

Reports whether an English noun is plural.

## Import

```ts
import { isPlural } from "@sgx4u/string";
```

## Signature

```ts
function isPlural(value: string): boolean;
function isPlural(options: IsPluralOptionsType): boolean;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** An English noun.

### `locale`

- **Type:** `LocaleArgumentType`
- **Required:** no
- **Default:** `"en"`
- **Meaning:** An English language tag, such as `en` or `en-US`.

## Examples

```ts
isPlural("cats");
// true
```

## Edge cases

An empty string returns `false`. A `locale` of the wrong type throws `TypeError`. A locale that is not English throws `RangeError`.

## Related

- [`pluralize`](../pluralize/pluralize.md) Returns the plural for a count.
- [`singularize`](../singularize/singularize.md) Returns the singular.
- [`isSingular`](../is-singular/is-singular.md) Reports whether a noun is singular.
- [`getPluralCategory`](../get-plural-category/get-plural-category.md) Returns the `Intl.PluralRules` category.
