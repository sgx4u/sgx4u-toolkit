# `toConfusableSkeleton`

Returns the UTS #39 confusable skeleton of `text`.

## Import

```ts
import { toConfusableSkeleton } from "@sgx4u/unicode-guard/confusables";
```

## Signature

```ts
function toConfusableSkeleton(text: string): string;
```

## Parameters

### `text`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text to reduce. The mapping is the Unicode 17.0.0 confusables table.

## Examples

```ts
toConfusableSkeleton("\u0430");
// "a"
```

## Edge cases

The skeleton is NFD, then each character replaced by its prototype, then NFD again. Characters that are not in the table stay. Applying the skeleton again returns the same string. The bidi skeleton is not used. A lone surrogate does not throw. A non-string `text` throws `TypeError`.

## Related

- [`areConfusable`](../are-confusable/are-confusable.md) compares two skeletons.
