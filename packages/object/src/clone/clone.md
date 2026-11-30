# `clone`

Copies `value` one level deep.

## Import

```ts
import { clone } from "@sgx4u/object";
```

## Signature

```ts
function clone<Value>(value: Value): Value;
```

## Parameters

### `value`

- **Type:** `Value`
- **Required:** yes
- **Default:**
- **Meaning:** Primitives, functions, `WeakMap`, and `WeakSet` are returned as-is. Arrays, records, dates, and other containers are new instances. Nested values are shared. The input is not mutated.

## Examples

```ts
const nested = { b: 1 };
const copied = clone({ a: nested });
// copied.a === nested
```

## Edge cases

`null`, a number, a string, a boolean, `undefined`: The same value.
A function, `WeakMap`, or `WeakSet`: The same reference.
A plain object or array: A new container. Nested objects and arrays are shared.
A `Date`: A new `Date` with the same time value.
A `Map` or `Set`: A new collection. Entries stay shared.
An `Error`: A new `Error` with the same name, message, and cause.

## Related

- [`cloneDeep`](../clone-deep/clone-deep.md) Use it when nested values must be copied too.
- [`cloneDeepWith`](../clone-deep-with/clone-deep-with.md) Use it when a customizer should replace some nodes.
