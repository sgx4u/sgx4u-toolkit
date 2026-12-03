# `surround`

Wraps `value` with `prefix` and `suffix`.

## Import

```ts
import { surround } from "@sgx4u/string";
```

## Signature

```ts
function surround(options: SurroundOptionsType): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Text to wrap. A non-string returns `undefined`.

### `prefix`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Text placed before `value`.

### `suffix`

- **Type:** `string`
- **Required:** no
- **Default:** the prefix
- **Meaning:** Text placed after `value`.

## Examples

```ts
surround({ value: "a", prefix: "*" });
// "*a*"
```

## Edge cases

A non-string returns `undefined`. Throws `TypeError` when `prefix` or `suffix` is not a string.
