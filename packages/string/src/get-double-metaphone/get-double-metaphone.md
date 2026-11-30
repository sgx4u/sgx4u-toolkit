# `getDoubleMetaphone`

Returns two phonetic codes for an English word.

## Import

```ts
import { getDoubleMetaphone } from "@sgx4u/string";
```

## Signature

```ts
function getDoubleMetaphone(
    value: unknown,
): DoubleMetaphoneCodeType | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
getDoubleMetaphone("Smith");
// {"primary":"SM0","secondary":"XMT"}
```

## Edge cases

When there is no alternate pronunciation, `secondary` equals `primary`.

## Related

- [`getSoundex`](../get-soundex/get-soundex.md) Returns an American Soundex code.
- [`getMetaphone`](../get-metaphone/get-metaphone.md) Returns an original Metaphone code.
- [`soundsAlike`](../sounds-alike/sounds-alike.md) Compares two phonetic codes.
