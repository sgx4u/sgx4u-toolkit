# `isNonEmptyString`

Reports whether `value` is a string with at least one UTF-16 code unit.

## Import

```ts
import { isNonEmptyString } from "@sgx4u/string";
```

## Signature

```ts
function isNonEmptyString(value: unknown): value is string;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
isNonEmptyString(" ");
// true
```

## Edge cases

An empty string returns `false`. A string of spaces returns `true`. Whitespace counts as content.

## Related

- [`isBlank`](../is-blank/is-blank.md) Reports empty text or Unicode whitespace.
- [`isEmptyString`](../is-empty-string/is-empty-string.md) Reports the empty string only.
- [`isString`](../is-string/is-string.md) Reports any string primitive.

