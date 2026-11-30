# `findAsync`

Returns the first item whose predicate is true, in input order.

## Import

```ts
import { findAsync } from "@sgx4u/array/async";
```

## Signature

```ts
function findAsync<Item>(
    findAsyncArguments: FindAsyncArgumentsType<Item>,
): Promise<Item | undefined>;
```

## Parameters

### `array`

- **Type:** `readonly Item[]`
- **Required:** yes
- **Default:**
- **Meaning:** Items to test.

### `predicate`

- **Type:** `( item: Item, index: number, array: readonly Item[], ) => boolean | Promise<boolean>`
- **Required:** yes
- **Default:**
- **Meaning:** `(item, index, array) => boolean or promise`.

### `concurrency`

- **Type:** `number`
- **Required:** no
- **Default:** `Infinity`
- **Meaning:** Maximum calls in flight. Defaults to `Infinity`.

### `signal`

- **Type:** `AbortSignal`
- **Required:** no
- **Default:** No signal. The call is not aborted.
- **Meaning:** Aborts before new work starts.

### `stopOnError`

- **Type:** `boolean`
- **Required:** no
- **Default:** `true`
- **Meaning:** Defaults to `true`.

## Examples

```ts
await findAsync({
    array: ["a", "bb"],
    predicate: async (item) => item.length > 1,
});
// "bb"
```

## Edge cases

The returned promise rejects when `array` is not an array, when `predicate` is not a function, when `concurrency` is unusable, or when `signal` is already aborted. `stopOnError` defaults to `true`.

A later predicate may finish first. The result is still the earliest match. Every item is visited.

When nothing matches, or the array is empty, the result is `undefined`. When a later match finishes first, the result is the earlier input item is still returned. When `array` is not an array, the result is Rejects with `TypeError`. When `predicate` is not a function, the result is Rejects with `TypeError`. When `stopOnError: true` and a predicate throws, the result is Rejects with that error. When `signal` is already aborted, the result is Rejects with `signal.reason`.

Only a predicate result of `true` is a match. The input is not mutated.
