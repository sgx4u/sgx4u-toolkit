# `toTitleCase`

Converts `value` to title case.

## Import

```ts
import { toTitleCase } from "@sgx4u/string";
```

## Signature

```ts
function toTitleCase(value: string): string | undefined;
function toTitleCase(options: ToTitleCaseOptionsType): string | undefined;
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
- **Meaning:** Locale for casing and for the small-word comparison.

### `style`

- **Type:** `TitleCaseStyleType`
- **Required:** no
- **Default:** `"capitalize-every-word"`
- **Meaning:** Which small-word list to use when `smallWords` is omitted.

### `smallWords`

- **Type:** `readonly string[]`
- **Required:** no
- **Default:**
- **Meaning:** Small words kept lowercase except at the ends.

## Examples

```ts
toTitleCase("the lord of the rings");
// "The Lord Of The Rings"
```

## Edge cases

An unknown `style` or an empty `locale` throws `RangeError`. An option with the wrong type throws `TypeError`. A caller can pass `smallWords`.
