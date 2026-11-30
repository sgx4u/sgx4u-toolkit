# `transformObject`

Reduces the own enumerable string keys of a plain object.

## Import

```ts
import { transformObject } from "@sgx4u/object";
```

## Signature

```ts
function transformObject<Accumulator>(
    transformObjectArguments: TransformObjectArgumentsType<Accumulator>,
): Accumulator | undefined;
```

## Parameters

### `object`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value to reduce. A value that is not a plain object returns `undefined`.

### `transformer`

- **Type:** `( accumulator: Accumulator, value: unknown, key: string, object: Record<string, unknown>, ) => Accumulator`
- **Required:** yes
- **Default:**
- **Meaning:** Combines one own enumerable string key into the accumulator. Called as `transformer(accumulator, value, key, object)` in insertion order. The caller owns `accumulator`; this function does not copy it.

### `initial`

- **Type:** `Accumulator`
- **Required:** yes
- **Default:**
- **Meaning:** The accumulator passed to the first key.

## Examples

```ts
transformObject({
    initial: 0,
    object: { a: 1, b: 2 },
    transformer: (sum, value) => sum + Number(value),
});
// 3
```

## Edge cases

`transformer` is called in insertion order. The accumulator is not copied. A value that is not a plain object returns `undefined`. The input object is not mutated. A missing or non-object arguments value raises `TypeError`.

Keys run in insertion order. The accumulator is not copied: if the transformer mutates it and returns it, that same value comes back. An empty object returns `initial`. A value that is not a plain object returns `undefined`.

Empty plain object: `initial`.
Array, `null`, or class instance: `undefined`.
Transformer returns the same accumulator: That reference.
`transformer` is not a function: `TypeError`.

Throws `TypeError` when `transformer` is not a function.
