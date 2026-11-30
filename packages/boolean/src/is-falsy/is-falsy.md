# `isFalsy`

Reports whether `value` is falsy under JavaScript `ToBoolean`.

## Import

```ts
import { isFalsy } from "@sgx4u/boolean";
```

## Signature

```ts
function isFalsy(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value to test with JavaScript's ordinary truthiness rules. The string `"false"` is not falsy. A boxed boolean is an object, so it is not falsy.

## Examples

```ts
isFalsy(0);
// true

isFalsy("false");
// false

isFalsy(Number.NaN);
// true
```

## Edge cases

`false`, `0`, `-0`, `0n`, `""`, `null`, `undefined`, and `NaN` return `true`. `true`, `1`, `"0"`, `[]`, and `new Boolean(false)` return `false`. `isFalsy` does not special-case `document.all` and does not throw.

## Related

- [`isTruthy`](../is-truthy/is-truthy.md) is the opposite of this result.
- [`isBoolean`](../is-boolean/is-boolean.md) reports whether the value is a primitive boolean, which is a narrower question.
