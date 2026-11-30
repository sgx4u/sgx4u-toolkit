# `isUpperCase`

Reports whether `value` is already in upper case and contains a cased letter.

## Import

```ts
import { isUpperCase } from "@sgx4u/string";
```

## Signature

```ts
function isUpperCase(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
isUpperCase("ABC");
// true
```

## Edge cases

An empty string and a digit string return `false`.

## Related

- [`toLowerCase`](../to-lower-case/to-lower-case.md) Lowercases the whole string.
- [`toUpperCase`](../to-upper-case/to-upper-case.md) Uppercases the whole string.
- [`isLowerCase`](../is-lower-case/is-lower-case.md) Reports whether the string is already lower case.
- [`swapCase`](../swap-case/swap-case.md) Swaps the case of every cased character.

