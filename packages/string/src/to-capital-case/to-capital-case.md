# `toCapitalCase`

Converts `value` to capital case.

## Import

```ts
import { toCapitalCase } from "@sgx4u/string";
```

## Signature

```ts
function toCapitalCase(value: string): string | undefined;
function toCapitalCase(options: ToCapitalCaseOptionsType): string | undefined;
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
toCapitalCase("fooBar");
// "Foo Bar"
```

## Edge cases

A non-string returns `undefined`. A `locale` of the wrong type throws `TypeError`. An empty `locale` throws `RangeError`.
