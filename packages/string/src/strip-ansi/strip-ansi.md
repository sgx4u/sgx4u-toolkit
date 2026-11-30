# `stripANSI`

Removes ANSI escape sequences from `value`.

## Import

```ts
import { stripANSI } from "@sgx4u/string";
```

## Signature

```ts
function stripANSI(value: unknown): string | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
stripANSI("\u001b[31mred\u001b[0m");
// "red"
```

## Edge cases

A non-string returns `undefined`.

