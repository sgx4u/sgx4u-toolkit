# `getOrdinal`

Writes an English ordinal such as `1st`, `2nd`, `3rd`, or `11th`.

## Import

```ts
import { getOrdinal } from "@sgx4u/string";
```

## Signature

```ts
function getOrdinal(options: GetOrdinalOptionsType): string;
```

## Parameters

### `count`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The integer to write with an English ordinal suffix.

### `locale`

- **Type:** `LocaleArgumentType`
- **Required:** no
- **Default:** `"en"`
- **Meaning:** An English language tag.

## Examples

```ts
getOrdinal({ count: 1 });
// "1st"
```

## Edge cases

11, 12, and 13 use `th`. An unsupported locale throws `RangeError`. Throws `TypeError` when `count` is missing or is not a number, or the argument is not an object.
