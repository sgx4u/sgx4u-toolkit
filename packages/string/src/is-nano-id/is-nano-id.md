# `isNanoID`

Reports whether `value` is a NanoID.

## Import

```ts
import { isNanoID } from "@sgx4u/string";
```

## Signature

```ts
function isNanoID(value: unknown): boolean;
function isNanoID(options: IsNanoIDOptionsType): boolean;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

### `length`

- **Type:** `number`
- **Required:** no
- **Default:** 21
- **Meaning:** Expected number of characters.

### `alphabet`

- **Type:** `string`
- **Required:** no
- **Default:** `"A-Za-z0-9_-"` as the 64-character NanoID alphabet
- **Meaning:** Characters that may appear in the identifier.

## Examples

```ts
isNanoID("value");
// false
```

## Edge cases

A non-string returns `false`. Throws `TypeError` when an option has the wrong type. Throws `RangeError` when `length` is not a positive integer.

## Related

- [`isUUID`](../is-uuid/is-uuid.md) Checks a UUID.
- [`isULID`](../is-ulid/is-ulid.md) Checks a ULID.
- [`isCUID`](../is-cuid/is-cuid.md) Checks a CUID.
- [`isCUID2`](../is-cuid2/is-cuid2.md) Checks a CUID2.
