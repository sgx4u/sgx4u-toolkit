# `toSentenceCase`

Converts `value` to sentence case.

## Import

```ts
import { toSentenceCase } from "@sgx4u/string";
```

## Signature

```ts
function toSentenceCase(value: string): string | undefined;
function toSentenceCase(options: ToSentenceCaseOptionsType): string | undefined;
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
toSentenceCase("fooBar");
// "Foo bar"
```

## Edge cases

A non-string returns `undefined`. A `locale` of the wrong type throws `TypeError`. An empty `locale` throws `RangeError`.
