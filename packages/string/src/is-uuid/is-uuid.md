# `isUUID`

Reports whether `value` is an RFC 9562 UUID.

## Import

```ts
import { isUUID } from "@sgx4u/string";
```

## Signature

```ts
function isUUID(value: unknown): boolean;
function isUUID(options: IsUUIDOptionsType): boolean;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

### `version`

- **Type:** `UUIDVersionType`
- **Required:** no
- **Default:** `"any"`
- **Meaning:** Which RFC 9562 version to accept. `"any"` allows versions 1 through 8 with a variant nibble of `8`, `9`, `a`, or `b`, plus the nil and max UUIDs. A number checks that version nibble. `"nil"` and `"max"` check those exact values.

### `allowURN`

- **Type:** `boolean`
- **Required:** no
- **Default:** false
- **Meaning:** When `true`, an optional `urn:uuid:` prefix is accepted. The prefix is case-insensitive. Braces are never accepted.

## Examples

```ts
isUUID("00000000-0000-0000-0000-000000000000");
// true
```

## Edge cases

Braces are rejected. `urn:uuid:` is accepted only when `allowURN` is true. Version 9 throws `RangeError`. Throws `TypeError` when an option has the wrong type.

## Related

- [`isULID`](../is-ulid/is-ulid.md) Checks a ULID.
- [`isCUID`](../is-cuid/is-cuid.md) Checks a CUID.
- [`isCUID2`](../is-cuid2/is-cuid2.md) Checks a CUID2.
- [`isNanoID`](../is-nano-id/is-nano-id.md) Checks a NanoID.
