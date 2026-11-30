# `isShallowEqual`

Reports whether two values match one level deep.

## Import

```ts
import { isShallowEqual } from "@sgx4u/object";
```

## Signature

```ts
function isShallowEqual(
    isShallowEqualArguments: IsShallowEqualArgumentsType,
): boolean;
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

## Examples

```ts
isShallowEqual({ first: { a: 1 }, second: { a: 1 } });
// true
```

## Edge cases

Nested objects are compared by reference. Dates compare by time. Data views compare by bytes, URLs by href, and `URLSearchParams` by their text. A boxed number, string, boolean, or bigint compares its wrapped value. The function does not throw.

`{ a: nested }` twice, same `nested`: `true`.
`{ a: { b: 1 } }` twice, different inner objects: `false`.
`NaN` and `NaN`, `+0` and `-0`: `true`.
Symbol keys: Compared only when `includeSymbols` is `true`.
Argument is not an object: `false`.

## Related

- [`isEqualWith`](../is-equal-with/is-equal-with.md) Use it when a comparator should decide some pairs.
- [`isMatch`](../is-match/is-match.md) Use it when extra keys on the object are allowed.
- [`isMatchWith`](../is-match-with/is-match-with.md) Use it when a comparator should decide some steps of that partial match.
