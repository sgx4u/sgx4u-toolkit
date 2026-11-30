# `equalsNormalized`

Reports whether two strings are equal after Unicode normalization.

## Import

```ts
import { equalsNormalized } from "@sgx4u/string";
```

## Signature

```ts
function equalsNormalized(options: EqualsNormalizedOptionsType): boolean;
```

## Parameters

### `first`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Left-hand string. A non-string returns `false`.

### `second`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Right-hand string. A non-string returns `false`.

### `form`

- **Type:** `UnicodeFormType`
- **Required:** no
- **Default:** `"NFC"`
- **Meaning:** `"NFC"`, `"NFD"`, `"NFKC"`, or `"NFKD"`.

## Examples

```ts
equalsNormalized({ first: "é", second: "e\u0301" });
// true
```

## Edge cases

A non-string returns `false`. A non-string `form` throws `TypeError`. An unknown `form` throws `RangeError`.

## Related

- [`compareStrings`](../compare-strings/compare-strings.md) Compares with `Intl.Collator`.
- [`compareNatural`](../compare-natural/compare-natural.md) Compares with numeric collation.
- [`equalsString`](../equals-string/equals-string.md) Reports equality under `Intl.Collator`.
- [`equalsIgnoreCase`](../equals-ignore-case/equals-ignore-case.md) Reports equality after case folding.
