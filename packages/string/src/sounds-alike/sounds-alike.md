# `soundsAlike`

Reports whether two words share a phonetic code.

## Import

```ts
import { soundsAlike } from "@sgx4u/string";
```

## Signature

```ts
function soundsAlike(options: SoundsAlikeOptionsType): boolean;
```

## Parameters

### `first`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The first string.

### `second`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The second string.

### `algorithm`

- **Type:** `SoundsAlikeAlgorithmType`
- **Required:** no
- **Default:** `"double-metaphone"`
- **Meaning:** Which code to compare. `"double-metaphone"` matches when any of the four codes are equal.

## Examples

```ts
soundsAlike({ first: "Smith", second: "Schmidt" });
// true
```

## Edge cases

A non-string returns `false`. Double Metaphone matches when any of the two codes overlap. Throws `RangeError` when `algorithm` is not a known algorithm. Throws `TypeError` when `algorithm` is present and is not a string.

## Related

- [`getSoundex`](../get-soundex/get-soundex.md) Returns an American Soundex code.
- [`getMetaphone`](../get-metaphone/get-metaphone.md) Returns an original Metaphone code.
- [`getDoubleMetaphone`](../get-double-metaphone/get-double-metaphone.md) Returns a primary and an alternate code.
