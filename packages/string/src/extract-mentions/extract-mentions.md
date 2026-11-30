# `extractMentions`

Finds @-mentions in `value`.

## Import

```ts
import { extractMentions } from "@sgx4u/string";
```

## Signature

```ts
function extractMentions(value: unknown): string[] | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
extractMentions("hi @ada");
// ["@ada"]
```

## Edge cases

No matches returns an empty array.
