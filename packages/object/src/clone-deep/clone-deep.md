# `cloneDeep`

Deep-copies `value`.

## Import

```ts
import { cloneDeep } from "@sgx4u/object";
```

## Signature

```ts
function cloneDeep(value: unknown): unknown;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** Pass a value, or `{ value, circular, prototypes, prototypeKeys }`. The object form is recognized with `readParameterRecord` when the argument owns `value` and its own string keys are only that allowed set. To copy an object that has exactly those keys, give it another own key, or pass it as the `value` of an options object. The input is not mutated.

## Examples

```ts
cloneDeep({ a: { b: 1 } });

cloneDeep({ value: box, circular: "preserve" });
```

## Edge cases

A cycle with `circular: "preserve"`: The clone points at itself. It is deep-equal to the source and is not the same reference.
`circular: "throw"` and a cycle: `RangeError` from `cloneDeepValue`.
`{ value: 1 }`: `1`, because the object is options.
`{ value: 1, extra: true }`: A copy of that object, because of the extra key.
A class instance: Own enumerable fields on a plain object, unless `prototypes` is `"keep"`.
JSON `__proto__`: Dropped. `({}).polluted` stays falsy.

Throws `RangeError` when `circular`, `prototypes`, or `prototypeKeys` is unknown, or when `circular` is `"throw"` and `cloneDeepValue` finds a cycle.

## Related

- [`cloneDeepWith`](../clone-deep-with/clone-deep-with.md) Use it when a customizer should replace some nodes.
- [`clone`](../clone/clone.md) Use it when one level of copying is enough.
