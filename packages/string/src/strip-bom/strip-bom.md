# `stripBOM`

Removes one leading U+FEFF byte order mark.

## Import

```ts
import { stripBOM } from "@sgx4u/string";
```

## Signature

```ts
function stripBOM(value: unknown): string | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
stripBOM("\uFEFFhello");
// "hello"
```

## Edge cases

Only a leading mark is removed. A non-string returns `undefined`.

