# `isMultipleOf`

Reports whether `value` is a finite integer multiple of `divisor`. Either argument not being a finite integer, or a divisor of zero, returns `false`.

## Import

```ts
import { isMultipleOf } from "@sgx4u/number";
```

## Signature

```ts
function isMultipleOf(
    isMultipleOfArguments: IsMultipleOfArgumentsType,
): boolean;
```

## Parameters

### `value`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The finite integer to test.

### `divisor`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The finite integer to divide by. Zero returns `false`.

## Examples

```ts
isMultipleOf({ value: 10, divisor: 5 });
// true
```

## Edge cases

The function does not throw for the inputs described above.

## Related

- [`isEven`](../is-even/is-even.md) Reports whether `value` is a finite even integer.
- [`getRemainder`](../get-remainder/get-remainder.md) Returns the JavaScript remainder.
