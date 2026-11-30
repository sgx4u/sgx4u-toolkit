# `isCapitalized`

Reports whether the first grapheme of `value` is an uppercase letter.

## Import

```ts
import { isCapitalized } from "@sgx4u/string";
```

## Signature

```ts
function isCapitalized(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
isCapitalized("Hello");
// true
```

## Edge cases

An empty string and a string that starts with a digit return `false`.

## Related

- [`capitalize`](../capitalize/capitalize.md) Uppercases the first grapheme.
- [`uncapitalize`](../uncapitalize/uncapitalize.md) Lowercases the first grapheme.

