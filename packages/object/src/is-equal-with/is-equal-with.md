# `isEqualWith`

Reports whether two values match, with a comparator at each pair.

## Import

```ts
import { isEqualWith } from "@sgx4u/object";
```

## Signature

```ts
function isEqualWith(isEqualWithArguments: IsEqualWithArgumentsType): boolean;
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

### `comparator`

- **Type:** `(details: EqualVisitType) => boolean | undefined`
- **Required:** yes
- **Default:**
- **Meaning:** Return a boolean to decide this pair. Return `undefined` to use the default deep-equality rule.

### `includeSymbols`

- **Type:** `boolean`
- **Required:** no
- **Default:** `false`
- **Meaning:** Compare enumerable symbol keys.

## Examples

```ts
isEqualWith({
    first: { a: 1 },
    second: { a: "1" },
    comparator: ({ first, second }) =>
        typeof first === "number" && typeof second === "string"
            ? first === Number(second)
            : undefined,
});
// true
```

## Edge cases

`undefined` from `comparator` keeps the default rule. Symbol keys are compared only when `includeSymbols` is `true`. Non-enumerable string keys stay out of the comparison.

Returns `undefined`: Default deep equality for that pair.
`Map` or `Set` entries: The comparator runs on each entry.
Returns `false` for equal numbers: `false`.
Not a function, or the argument is not an object: `TypeError`.

Throws `TypeError` when `comparator` is not a function.

## Related

- [`isMatch`](../is-match/is-match.md) Use it when extra keys on the object are allowed.
- [`isMatchWith`](../is-match-with/is-match-with.md) Use it when a comparator should decide some steps of that partial match.
- [`isEqual`](../is-equal/is-equal.md) Use it when the comparison is deep.
