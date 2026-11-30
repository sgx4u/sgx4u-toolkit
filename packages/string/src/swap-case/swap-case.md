# `swapCase`

Swaps the case of every cased character in `value`.

## Import

```ts
import { swapCase } from "@sgx4u/string";
```

## Signature

```ts
function swapCase(value: string): string | undefined;
function swapCase(options: SwapCaseOptionsType): string | undefined;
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
- **Default:** The runtime locale, read on each call.
- **Meaning:** Locale passed to casing.

## Examples

```ts
swapCase("Hello");
// "hELLO"
```

## Edge cases

Digits stay as they are. A non-string returns `undefined`. A `locale` of the wrong type throws `TypeError`. An empty `locale` throws `RangeError`.

## Related

- [`toLowerCase`](../to-lower-case/to-lower-case.md) Lowercases the whole string.
- [`toUpperCase`](../to-upper-case/to-upper-case.md) Uppercases the whole string.
- [`isLowerCase`](../is-lower-case/is-lower-case.md) Reports whether the string is already lower case.
- [`isUpperCase`](../is-upper-case/is-upper-case.md) Reports whether the string is already upper case.
