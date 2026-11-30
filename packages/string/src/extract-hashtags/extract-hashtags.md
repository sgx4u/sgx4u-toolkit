# `extractHashtags`

Finds hashtags in `value`.

## Import

```ts
import { extractHashtags } from "@sgx4u/string";
```

## Signature

```ts
function extractHashtags(value: unknown): string[] | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
extractHashtags("#Hello");
// ["#Hello"]
```

## Edge cases

No matches returns an empty array.

