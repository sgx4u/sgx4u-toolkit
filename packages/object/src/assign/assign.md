# `assign`

Copies enumerable string keys into a new object.

## Import

```ts
import { assign } from "@sgx4u/object";
```

## Signature

```ts
function assign(
    assignArguments: AssignArgumentsType,
): Record<string, unknown> | undefined;
```

## Parameters

### `objects`

- **Type:** `readonly unknown[]`
- **Required:** yes
- **Default:**
- **Meaning:** Sources copied from left to right. A non-array makes `assign` return `undefined`.

## Examples

```ts
assign({ objects: [{ a: 1, b: 1 }, { a: 2 }] });
// { a: 2, b: 1 }
```

## Edge cases

Later object-like items overwrite earlier keys. Arrays contribute their index keys. Dangerous keys (`__proto__`, `prototype`, and `constructor`) are skipped, so they cannot change `Object.prototype`. An empty list, or a list made only of primitives, returns `{}`. The inputs are not mutated.

`objects: []`: `{}`.
Only primitives, `null`, or `undefined`: `{}`.
An array source: Index keys are copied onto the result object.
`__proto__`, `prototype`, `constructor`: Skipped. `({}).polluted` stays falsy.
Symbol keys: Ignored.
`objects` is not an array, or the argument is not an object: `undefined`.

## Related

- [`mergeDeep`](../merge-deep/merge-deep.md) Use it when nested objects should merge.
- [`defaults`](../defaults/defaults.md) Use it when only missing and `undefined` keys should be filled.
- [`defaultsDeep`](../defaults-deep/defaults-deep.md) Use it when that fill should walk nested objects.
