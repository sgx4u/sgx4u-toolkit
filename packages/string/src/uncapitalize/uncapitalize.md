# `uncapitalize`

Lowercases the first grapheme of `value` and leaves the rest unchanged.

## Import

```ts
import { uncapitalize } from "@sgx4u/string";
```

## Signature

```ts
function uncapitalize(value: string): string | undefined;
function uncapitalize(options: UncapitalizeOptionsType): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

### `locale`

- **Type:** `LocaleArgumentType`
- **Required:** no
- **Default:** The runtime locale, read on each call.
- **Meaning:** Locale passed to casing.

## Examples

```ts
uncapitalize("Hello");
// "hello"
```

## Edge cases

Turkish `I` with `locale: "tr-TR"` becomes `ı`. A `locale` of the wrong type throws `TypeError`. An empty `locale` throws `RangeError`.

## Related

- [`capitalize`](../capitalize/capitalize.md) Uppercases the first grapheme.
- [`isCapitalized`](../is-capitalized/is-capitalized.md) Reports whether the first grapheme is uppercase.
