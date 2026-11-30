# `isJSON`

Reports whether `value` is text that `JSON.parse` accepts.

## Import

```ts
import { isJSON } from "@sgx4u/string";
```

## Signature

```ts
function isJSON(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
isJSON("value");
// false
```

## Edge cases

A non-string returns `false`.

