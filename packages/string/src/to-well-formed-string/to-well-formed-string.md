# `toWellFormedString`

Replaces lone surrogates the way `String.prototype.toWellFormed` does.

## Import

```ts
import { toWellFormedString } from "@sgx4u/string";
```

## Signature

```ts
function toWellFormedString(value: unknown): string | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
toWellFormedString("ok");
// "ok"
```

## Edge cases

A lone surrogate is replaced. A non-string returns `undefined`.

