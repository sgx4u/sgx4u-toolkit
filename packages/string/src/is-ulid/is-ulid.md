# `isULID`

Reports whether `value` is a ULID.

## Import

```ts
import { isULID } from "@sgx4u/string";
```

## Signature

```ts
function isULID(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
isULID("value");
// false
```

## Edge cases

A non-string returns `false`.

## Related

- [`isUUID`](../is-uuid/is-uuid.md) Checks a UUID.
- [`isCUID`](../is-cuid/is-cuid.md) Checks a CUID.
- [`isCUID2`](../is-cuid2/is-cuid2.md) Checks a CUID2.
- [`isNanoID`](../is-nano-id/is-nano-id.md) Checks a NanoID.

