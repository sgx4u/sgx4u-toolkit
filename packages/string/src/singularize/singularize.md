# `singularize`

Returns the English singular of a noun.

## Import

```ts
import { singularize } from "@sgx4u/string";
```

## Signature

```ts
function singularize(value: string): string;
function singularize(options: SingularizeOptionsType): string | undefined;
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
singularize("cities");
// "city"
```

## Edge cases

An unsupported locale throws `RangeError`. A `locale` of the wrong type throws `TypeError`.

## Related

- [`pluralize`](../pluralize/pluralize.md) Returns the plural for a count.
- [`isPlural`](../is-plural/is-plural.md) Reports whether a noun is plural.
- [`isSingular`](../is-singular/is-singular.md) Reports whether a noun is singular.
- [`getPluralCategory`](../get-plural-category/get-plural-category.md) Returns the `Intl.PluralRules` category.
