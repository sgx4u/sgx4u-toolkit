# `escapeCSV`

Quotes a CSV field when the field would otherwise split or break a line.

## Import

```ts
import { escapeCSV } from "@sgx4u/string";
```

## Signature

```ts
function escapeCSV(value: string): string;
function escapeCSV(options: EscapeCSVOptionsType): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** One CSV field.

### `delimiter`

- **Type:** `string`
- **Required:** no
- **Default:** `","`
- **Meaning:** The field separator the field is checked against. An empty delimiter is rejected.

## Examples

```ts
escapeCSV("a,b");
// "\"a,b\""
```

## Edge cases

A plain field is returned unchanged. Throws `TypeError` when `delimiter` is present and is not a string. Throws `RangeError` when `delimiter` is empty.
