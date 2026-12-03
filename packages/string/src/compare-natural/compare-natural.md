# `compareNatural`

Compares two strings with numeric collation.

## Import

```ts
import { compareNatural } from "@sgx4u/string";
```

## Signature

```ts
function compareNatural(
    options: CompareStringsOptionsType,
): -1 | 0 | 1 | undefined;
```

## Parameters

### `first`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Left-hand string. A non-string returns `undefined`.

### `second`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Right-hand string. A non-string returns `undefined`.

### `locale`

- **Type:** `LocaleArgumentType`
- **Required:** no
- **Default:** the runtime locale
- **Meaning:** Locale passed to a numeric collator.

### `numeric`

- **Type:** `boolean`
- **Required:** no
- **Default:** false
- **Meaning:** The `numeric` value.

### `sensitivity`

- **Type:** `CollatorSensitivityType`
- **Required:** no
- **Default:** `"variant"`
- **Meaning:** Collator sensitivity. Numeric comparison is always on.

## Examples

```ts
compareNatural({ first: "a2", second: "a10" });
// -1
```

## Edge cases

A non-string returns `undefined`. Throws `RangeError` when `sensitivity` is unknown. Throws `TypeError` when `locale` or `sensitivity` has the wrong type.

## Related

- [`compareStrings`](../compare-strings/compare-strings.md) Compares with `Intl.Collator`.
- [`equalsString`](../equals-string/equals-string.md) Reports equality under `Intl.Collator`.
- [`equalsIgnoreCase`](../equals-ignore-case/equals-ignore-case.md) Reports equality after case folding.
- [`equalsNormalized`](../equals-normalized/equals-normalized.md) Reports equality after Unicode normalization.
