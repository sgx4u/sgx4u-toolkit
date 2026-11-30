# `getSoundex`

Returns the American Soundex code of an English name.

## Import

```ts
import { getSoundex } from "@sgx4u/string";
```

## Signature

```ts
function getSoundex(value: unknown): string | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
getSoundex("Robert");
// "R163"
```

## Edge cases

A string with no letters returns `undefined`.

## Related

- [`getMetaphone`](../get-metaphone/get-metaphone.md) Returns an original Metaphone code.
- [`getDoubleMetaphone`](../get-double-metaphone/get-double-metaphone.md) Returns a primary and an alternate code.
- [`soundsAlike`](../sounds-alike/sounds-alike.md) Compares two phonetic codes.

