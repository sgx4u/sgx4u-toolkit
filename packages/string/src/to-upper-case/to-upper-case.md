# `toUpperCase`

Returns `value` converted with `toLocaleUpperCase`.

## Import

```ts
import { toUpperCase } from "@sgx4u/string";
```

## Signature

```ts
function toUpperCase(value: string): string | undefined;
function toUpperCase(options: ToUpperCaseOptionsType): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

### `locale`

- **Type:** `LocaleArgumentType`
- **Required:** no
- **Default:** the runtime locale
- **Meaning:** Locale passed to casing.

## Examples

```ts
toUpperCase("Hello");
// "HELLO"
```

## Edge cases

A non-string returns `undefined`. An empty locale throws `RangeError`. Throws `TypeError` when `locale` is not a string or a list of strings.

## Related

- [`toLowerCase`](../to-lower-case/to-lower-case.md) Lowercases the whole string.
- [`isLowerCase`](../is-lower-case/is-lower-case.md) Reports whether the string is already lower case.
- [`isUpperCase`](../is-upper-case/is-upper-case.md) Reports whether the string is already upper case.
- [`swapCase`](../swap-case/swap-case.md) Swaps the case of every cased character.
