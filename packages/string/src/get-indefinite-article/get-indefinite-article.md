# `getIndefiniteArticle`

Returns the English indefinite article for a word.

## Import

```ts
import { getIndefiniteArticle } from "@sgx4u/string";
```

## Signature

```ts
function getIndefiniteArticle(value: string): string;
function getIndefiniteArticle(
    options: GetIndefiniteArticleOptionsType,
): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The word that follows the article.

### `locale`

- **Type:** `LocaleArgumentType`
- **Required:** no
- **Default:** `"en"`
- **Meaning:** An English language tag.

## Examples

```ts
getIndefiniteArticle("apple");
// "an"
```

## Edge cases

An unsupported locale throws `RangeError`. A `locale` of the wrong type throws `TypeError`.
