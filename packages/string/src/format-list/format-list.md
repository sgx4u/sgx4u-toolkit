# `formatList`

Formats `values` with `Intl.ListFormat`.

## Import

```ts
import { formatList } from "@sgx4u/string";
```

## Signature

```ts
function formatList(options: FormatListOptionsType): string | undefined;
```

## Parameters

### `values`

- **Type:** `readonly string[]`
- **Required:** yes
- **Default:**
- **Meaning:** Strings to format. An empty array returns `""`. A non-string element throws `TypeError`.

### `locale`

- **Type:** `LocaleArgumentType`
- **Required:** no
- **Default:** the runtime locale
- **Meaning:** Locale passed to `Intl.ListFormat`.

### `type`

- **Type:** `"conjunction" | "disjunction" | "unit"`
- **Required:** no
- **Default:** `"conjunction"`
- **Meaning:** `"conjunction"`, `"disjunction"`, or `"unit"`.

### `style`

- **Type:** `"long" | "short" | "narrow"`
- **Required:** no
- **Default:** `"long"`
- **Meaning:** `"long"`, `"short"`, or `"narrow"`.

## Examples

```ts
formatList({ values: ["a", "b"] });
// "a and b"
```

## Edge cases

A non-string element throws `TypeError`. Throws `RangeError` when `type` or `style` is unknown.
