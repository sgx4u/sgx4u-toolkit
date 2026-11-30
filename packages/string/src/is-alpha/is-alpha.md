# `isAlpha`

Reports whether every grapheme in `value` is a letter.

## Import

```ts
import { isAlpha } from "@sgx4u/string";
```

## Signature

```ts
function isAlpha(value: unknown): boolean;
function isAlpha(options: IsAlphaOptionsType): boolean;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

### `locale`

- **Type:** `string`
- **Required:** no
- **Default:** The runtime locale, read on each call.
- **Meaning:** `"ascii"` allows only A-Z and a-z. A BCP 47 tag limits letters to that language's usual script.

## Examples

```ts
isAlpha("Héllo");
// true
```

## Edge cases

An empty string returns `false`. A non-string `locale` throws `TypeError`. An empty `locale` throws `RangeError`.
