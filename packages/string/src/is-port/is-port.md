# `isPort`

Reports whether `value` is a TCP or UDP port as a digit string.

## Import

```ts
import { isPort } from "@sgx4u/string";
```

## Signature

```ts
function isPort(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
isPort("value");
// false
```

## Edge cases

A non-string returns `false`.

