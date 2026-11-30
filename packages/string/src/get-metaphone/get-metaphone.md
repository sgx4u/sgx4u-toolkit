# `getMetaphone`

Returns the original Metaphone code of an English word.

## Import

```ts
import { getMetaphone } from "@sgx4u/string";
```

## Signature

```ts
function getMetaphone(value: unknown): string | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
getMetaphone("Robert"); // "RBRT"
getMetaphone("Rupert"); // "RPRT"
getMetaphone("Smith"); // "SM0"
```

## Edge cases

A string with no letters returns `undefined`.

## Related

- [`getSoundex`](../get-soundex/get-soundex.md) Returns an American Soundex code.
- [`getDoubleMetaphone`](../get-double-metaphone/get-double-metaphone.md) Returns a primary and an alternate code.
- [`soundsAlike`](../sounds-alike/sounds-alike.md) Compares two phonetic codes.

