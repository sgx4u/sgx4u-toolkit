# `isASCII`

Reports whether every code point in `value` is in the range 0 through 127.

## Import

```ts
import { isASCII } from "@sgx4u/string";
```

## Signature

```ts
function isASCII(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
isASCII("abc");
// true
```

## Edge cases

An empty string returns `true`. A character above 127 returns `false`.

