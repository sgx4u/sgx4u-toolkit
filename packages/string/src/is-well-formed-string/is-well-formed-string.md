# `isWellFormedString`

Reports whether `value` is a well-formed string of UTF-16 code units.

## Import

```ts
import { isWellFormedString } from "@sgx4u/string";
```

## Signature

```ts
function isWellFormedString(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
isWellFormedString("hello");
// true
```

## Edge cases

A lone surrogate returns `false`. An empty string returns `true`.

