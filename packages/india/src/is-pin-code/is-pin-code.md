# `isPinCode`

Reports whether `value` is a six-digit Indian PIN code.

## Import

```ts
import { isPinCode } from "@sgx4u/india";
```

## Signature

```ts
function isPinCode(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** A candidate PIN. Six digits, or two groups of three with one space.

## Examples

```ts
isPinCode("700 001");
// true

isPinCode("070001");
// false
```

## Edge cases

Surrounding whitespace is removed. One space between the halves, as in `700 001`, is removed by this function. The remaining digits are checked with `isPostalCode({ value, country: "IN" })` from `@sgx4u/string/validators/locale`. This function does not repeat that pattern. The first digit must be 1 to 9, so `070001` is rejected, and seven digits are rejected. A hyphen, or more than one space, returns `false`. A non-string returns `false`. `isPinCode` does not throw.

## Related

- [`getPinCodeRegion`](../get-pin-code-region/get-pin-code-region.md) names the region and postal circle of a PIN this function accepts.
