# `isLowerCase`

Reports whether `value` is already in lower case and contains a cased letter.

## Import

```ts
import { isLowerCase } from "@sgx4u/string";
```

## Signature

```ts
function isLowerCase(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
isLowerCase("abc");
// true
```

## Edge cases

Digits alone return `false`. The check uses the runtime locale.

## Related

- [`toLowerCase`](../to-lower-case/to-lower-case.md) Lowercases the whole string.
- [`toUpperCase`](../to-upper-case/to-upper-case.md) Uppercases the whole string.
- [`isUpperCase`](../is-upper-case/is-upper-case.md) Reports whether the string is already upper case.
- [`swapCase`](../swap-case/swap-case.md) Swaps the case of every cased character.

