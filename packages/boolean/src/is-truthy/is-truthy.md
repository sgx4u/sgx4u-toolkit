# `isTruthy`

Reports whether `value` is truthy under JavaScript `ToBoolean`.

## Import

```ts
import { isTruthy } from "@sgx4u/boolean";
```

## Signature

```ts
function isTruthy(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value to test with JavaScript's ordinary truthiness rules. This is the opposite of `isFalsy`. The string `"false"` is truthy. A boxed boolean is truthy because it is an object.

## Examples

```ts
isTruthy("false");
// true

isTruthy(0);
// false

isTruthy([]);
// true
```

## Edge cases

`false`, `0`, `-0`, `0n`, `""`, `null`, `undefined`, and `NaN` return `false`. `"false"`, `"0"`, `[]`, `{}`, and `new Boolean(false)` return `true`. `isTruthy` does not throw.

## Related

- [`isFalsy`](../is-falsy/is-falsy.md) is the opposite of this result.
- [`isBoolean`](../is-boolean/is-boolean.md) reports whether the value is a primitive boolean.
