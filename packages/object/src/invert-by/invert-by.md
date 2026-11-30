# `invertBy`

Groups the keys of a plain object by an iteratee.

## Import

```ts
import { invertBy } from "@sgx4u/object";
```

## Signature

```ts
function invertBy(
    invertByArguments: InvertByArgumentsType,
): Record<string, string[]> | undefined;
```

## Parameters

### `object`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The dictionary whose keys are grouped. `null`, primitives, and arrays return `undefined`.

### `iteratee`

- **Type:** `InvertByIterateeType`
- **Required:** no
- **Default:** `(value) => String(value)`
- **Meaning:** Computes the group for one entry.

## Examples

```ts
invertBy({ object: { a: 1, b: 2, c: 1 } });
// { "1": ["a", "c"], "2": ["b"] }

invertBy({
    object: { a: "x", b: "yy" },
    iteratee: (value) => String(value).length,
});
// { "1": ["a"], "2": ["b"] }
```

## Edge cases

The argument is `{ object, iteratee }`. Each own enumerable string key is placed in the array for `String(iteratee(value, key, object))`. The first time a group appears sets its position. Keys inside a group stay in enumeration order. When `iteratee` is omitted, the group is `String(value)`. A group named `"__proto__"`, `"prototype"`, or `"constructor"` is skipped. The input is not mutated. `null`, primitives, and arrays return `undefined`.

`null`, primitives, and arrays return `undefined`. A bare object that is not the options object returns `undefined`.

`iteratee` throws `TypeError` when the property is present and is not a function. A group named `"__proto__"`, `"prototype"`, or `"constructor"` is skipped. The input is not mutated.

Throws `TypeError` when `iteratee` is present and is not a function.

## Related

- [`invert`](../invert/invert.md) Use it when values become keys.
