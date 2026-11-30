# `humanize`

Turns a token into a short sentence-style phrase.

## Import

```ts
import { humanize } from "@sgx4u/string";
```

## Signature

```ts
function humanize(value: unknown): string | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
humanize("foo_bar");
// "Foo bar"
```

## Edge cases

A non-string returns `undefined`.

