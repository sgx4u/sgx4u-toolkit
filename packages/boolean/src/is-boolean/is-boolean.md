# `isBoolean`

Reports whether `value` is a primitive boolean.

## Import

```ts
import { isBoolean } from "@sgx4u/boolean";
```

## Signature

```ts
function isBoolean(value: unknown): value is boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value to test. The check is `typeof value === "boolean"`, which stays valid across realms. A boxed `Boolean` is an object, so it returns `false`.

## Examples

```ts
isBoolean(false);
// true

isBoolean(new Boolean(false));
// false

isBoolean("true");
// false
```

## Edge cases

`true` and `false` return `true`. `new Boolean(true)`, `new Boolean(false)`, `0`, `1`, `"true"`, `null`, and `undefined` return `false`. `isBoolean` does not throw.

## Related

- [`isTruthy`](../is-truthy/is-truthy.md) reports JavaScript truthiness, so `"false"` and `new Boolean(false)` are truthy.
- [`isFalsy`](../is-falsy/is-falsy.md) reports the opposite of `isTruthy`.
- [`parseBoolean`](../parse-boolean/parse-boolean.md) recognizes tokens such as `"true"` and `1`, which are not primitive booleans.
