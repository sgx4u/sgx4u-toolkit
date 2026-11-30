# `cloneDeepWith`

Deep-copies `value`, asking `customizer` at every node.

## Import

```ts
import { cloneDeepWith, cloneContinue } from "@sgx4u/object";
```

## Signature

```ts
function cloneDeepWith(
    cloneDeepWithArguments: CloneDeepWithArgumentsType,
): unknown;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value to copy.

### `customizer`

- **Type:** `(details: CloneVisitType) => unknown`
- **Required:** yes
- **Default:**
- **Meaning:** Called before the default clone of each value. Return `cloneContinue` to keep the default clone. Return `undefined` to store `undefined`. Any other return value is used as-is and is not cloned further.

### `circular`

- **Type:** `CircularPolicyType`
- **Required:** no
- **Default:** `"preserve"`
- **Meaning:** What to do when a nested value points at an ancestor.

### `prototypes`

- **Type:** `PrototypePolicyType`
- **Required:** no
- **Default:** `"strip"`
- **Meaning:** How a class instance is copied.

## Examples

```ts
cloneDeepWith({
    value: { n: 1 },
    customizer: ({ value }) => (value === 1 ? 2 : cloneContinue),
});
// { n: 2 }
```

## Edge cases

When the customizer returns `cloneContinue`, the default clone proceeds. When it returns `undefined`, the clone stores `undefined`. Dangerous keys are skipped. The input is not mutated.

`cloneContinue`: The default deep clone.
`undefined`: `undefined`.
Any other value: That value, with no further cloning.
Missing or non-function `customizer`: `TypeError`.
`circular: "throw"` and a cycle: `RangeError`.

Throws `TypeError` when `customizer` is not a function. Throws `RangeError` when `circular` or `prototypes` is unknown, or when `circular` is `"throw"` and `cloneDeepValue` finds a cycle.

## Related

- [`clone`](../clone/clone.md) Use it when one level of copying is enough.
- [`cloneDeep`](../clone-deep/clone-deep.md) Use it when nested values must be copied too.
