# `getInitials`

Returns the first grapheme of each word, sliced to `maximumLength`.

## Import

```ts
import { getInitials } from "@sgx4u/string";
```

## Signature

```ts
function getInitials(value: string): string | undefined;
function getInitials(options: GetInitialsOptionsType): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

### `maximumLength`

- **Type:** `number`
- **Required:** no
- **Default:** 2
- **Meaning:** How many initials to keep.

### `locale`

- **Type:** `LocaleArgumentType`
- **Required:** no
- **Default:** the runtime locale
- **Meaning:** Locale used for grapheme boundaries and uppercase.

## Examples

```ts
getInitials("Mary Jane Watson");
// "MJ"
```

## Edge cases

Pass `maximumLength: 3` for `MJW`. An option with the wrong type throws `TypeError`. A negative or non-integer `maximumLength`, or an empty `locale`, throws `RangeError`.
