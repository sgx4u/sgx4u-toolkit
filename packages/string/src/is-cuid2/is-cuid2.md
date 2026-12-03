# `isCUID2`

Reports whether `value` is a CUID2.

## Import

```ts
import { isCUID2 } from "@sgx4u/string";
```

## Signature

```ts
function isCUID2(value: unknown): boolean;
function isCUID2(options: IsCUID2OptionsType): boolean;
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
- **Default:** 24
- **Meaning:** Expected length, counting every character. The first character is still a lowercase letter.

## Examples

```ts
isCUID2("value");
// false
```

## Edge cases

A non-string returns `false`. Throws `TypeError` when `length` is present and is not a number. Throws `RangeError` when `length` is less than 1 or is not an integer.

## Related

- [`isUUID`](../is-uuid/is-uuid.md) Checks a UUID.
- [`isULID`](../is-ulid/is-ulid.md) Checks a ULID.
- [`isCUID`](../is-cuid/is-cuid.md) Checks a CUID.
- [`isNanoID`](../is-nano-id/is-nano-id.md) Checks a NanoID.
