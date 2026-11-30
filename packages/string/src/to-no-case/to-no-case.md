# `toNoCase`

Converts `value` to space-separated lower case.

## Import

```ts
import { toNoCase } from "@sgx4u/string";
```

## Signature

```ts
function toNoCase(value: string): string | undefined;
function toNoCase(options: ToNoCaseOptionsType): string | undefined;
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
toNoCase("fooBar");
// "foo bar"
```

## Edge cases

A non-string returns `undefined`. A `locale` of the wrong type throws `TypeError`. An empty `locale` throws `RangeError`.
