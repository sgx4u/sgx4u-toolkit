# `isCUID`

Reports whether `value` is a CUID.

## Import

```ts
import { isCUID } from "@sgx4u/string";
```

## Signature

```ts
function isCUID(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
isCUID("value");
// false
```

## Edge cases

A non-string returns `false`.

## Related

- [`isUUID`](../is-uuid/is-uuid.md) Checks a UUID.
- [`isULID`](../is-ulid/is-ulid.md) Checks a ULID.
- [`isCUID2`](../is-cuid2/is-cuid2.md) Checks a CUID2.
- [`isNanoID`](../is-nano-id/is-nano-id.md) Checks a NanoID.

