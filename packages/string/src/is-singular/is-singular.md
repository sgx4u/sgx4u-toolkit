# `isSingular`

Reports whether an English noun is singular.

## Import

```ts
import { isSingular } from "@sgx4u/string";
```

## Signature

```ts
function isSingular(value: string): boolean;
function isSingular(options: IsSingularOptionsType): boolean;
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
isSingular("cat");
// true
```

## Edge cases

`cats` returns `false`. `sheep` returns `true`. A `locale` of the wrong type throws `TypeError`. A locale that is not English throws `RangeError`.

## Related

- [`pluralize`](../pluralize/pluralize.md) Returns the plural for a count.
- [`singularize`](../singularize/singularize.md) Returns the singular.
- [`isPlural`](../is-plural/is-plural.md) Reports whether a noun is plural.
- [`getPluralCategory`](../get-plural-category/get-plural-category.md) Returns the `Intl.PluralRules` category.
