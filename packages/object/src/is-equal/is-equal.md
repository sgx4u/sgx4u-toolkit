# `isEqual`

Reports whether two values have the same structure.

## Import

```ts
import { isEqual } from "@sgx4u/object";
```

## Signature

```ts
function isEqual(isEqualArguments: IsEqualArgumentsType): boolean;
```

## Parameters

### `first`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The first value.

### `second`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The second value.

### `includeSymbols`

- **Type:** `boolean`
- **Required:** no
- **Default:** `false`
- **Meaning:** Compare enumerable symbol keys.

### `includeNonEnumerable`

- **Type:** `boolean`
- **Required:** no
- **Default:** `false`
- **Meaning:** Compare non-enumerable string keys.

### `circular`

- **Type:** `unknown`
- **Required:** no
- **Default:**
- **Meaning:** Ignored. Cycles are always compared, including when this is `"throw"` or any other value.

## Examples

```ts
isEqual({ first: { a: Number.NaN }, second: { a: Number.NaN } });
// true
```

## Edge cases

`NaN` equals `NaN`, `+0` equals `-0`, and invalid dates are equal. Cycles are always tolerated: `circular` is ignored, and the function does not throw.

`NaN` and `NaN`: `true`.
`Object(1)` and `Object(2)`: `false`. The wrapped values differ.
`+0` and `-0`: `true`.
Two invalid `Date`s: `true`.
`[1, , 3]` and `[1, undefined, 3]`: `false`. A hole is not a stored `undefined`.
Symbol keys: Equal when `includeSymbols` is omitted, even if the symbol values differ.
Different symbol values with `includeSymbols: true`: `false`.
A cycle, even with `circular: "throw"`: Compared, and the call returns a boolean.
Argument is not an object: `false`.

## Related

- [`isShallowEqual`](../is-shallow-equal/is-shallow-equal.md) Use it when only one level should be compared.
- [`isEqualWith`](../is-equal-with/is-equal-with.md) Use it when a comparator should decide some pairs.
- [`isMatch`](../is-match/is-match.md) Use it when extra keys on the object are allowed.
