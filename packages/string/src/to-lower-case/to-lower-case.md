# `toLowerCase`

Returns `value` converted with `toLocaleLowerCase`.

## Import

```ts
import { toLowerCase } from "@sgx4u/string";
```

## Signature

```ts
function toLowerCase(value: string): string | undefined;
function toLowerCase(options: ToLowerCaseOptionsType): string | undefined;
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
toLowerCase("Hello");
// "hello"
```

## Edge cases

A non-string returns `undefined`. An empty locale throws `RangeError`. Throws `TypeError` when `locale` is not a string or a list of strings.

## Related

- [`toUpperCase`](../to-upper-case/to-upper-case.md) Uppercases the whole string.
- [`isLowerCase`](../is-lower-case/is-lower-case.md) Reports whether the string is already lower case.
- [`isUpperCase`](../is-upper-case/is-upper-case.md) Reports whether the string is already upper case.
- [`swapCase`](../swap-case/swap-case.md) Swaps the case of every cased character.
