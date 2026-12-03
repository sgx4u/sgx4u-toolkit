# `formatCount`

Formats a count and the matching English noun.

## Import

```ts
import { formatCount } from "@sgx4u/string";
```

## Signature

```ts
function formatCount(options: FormatCountOptionsType): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The English noun to inflect.

### `count`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** How many things the phrase names.

### `locale`

- **Type:** `LocaleArgumentType`
- **Required:** no
- **Default:** `"en"`
- **Meaning:** An English language tag used for the number and the noun.

## Examples

```ts
formatCount({ value: "apple", count: 2 });
// "2 apples"
```

## Edge cases

The number is formatted with `Intl.NumberFormat`. Throws `TypeError` when `count` is missing or is not a number, or the argument is not an object. Throws `RangeError` when `count` is not finite, or `locale` is not English.
