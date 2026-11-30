# `isMatchWith`

Reports whether `object` matches `specification`, with a comparator.

## Import

```ts
import { isMatchWith } from "@sgx4u/object";
```

## Signature

```ts
function isMatchWith(
    isMatchWithArguments: IsMatchWithArgumentsType,
): boolean;
```

## Parameters

### `object`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value to test. A non-object returns `false`.

### `specification`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The required structure. Extra keys on `object` are allowed. `null` matches only `null`.

### `comparator`

- **Type:** `(details: MatchVisitType) => boolean | undefined`
- **Required:** yes
- **Default:**
- **Meaning:** Return a boolean to decide this step. Return `undefined` to use the default `isMatch` rule.

## Examples

```ts
isMatchWith({
    object: { a: 2 },
    specification: { a: 1 },
    comparator: ({ object, specification }) =>
        typeof object === "number" && typeof specification === "number"
            ? object > specification
            : undefined,
});
// true
```

## Edge cases

`undefined` from `comparator` keeps the default `isMatch` rule for that step. A boolean decides the step.

Returns `undefined`: Default `isMatch` rule for that step, then the walk continues.
Returns `false` at the root: `false`, with no further walk.
Not a function: `TypeError`.

Throws `TypeError` when `comparator` is not a function.

## Related

- [`isEqual`](../is-equal/is-equal.md) Use it when the comparison is deep.
- [`isShallowEqual`](../is-shallow-equal/is-shallow-equal.md) Use it when only one level should be compared.
- [`isEqualWith`](../is-equal-with/is-equal-with.md) Use it when a comparator should decide some pairs.
