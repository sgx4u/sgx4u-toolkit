# `isBlank`

Reports whether `value` is empty or contains only Unicode whitespace.

## Import

```ts
import { isBlank } from "@sgx4u/string";
```

## Signature

```ts
function isBlank(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
isBlank("  ");
// true
```

## Edge cases

A non-breaking space is blank. A letter is not.

## Related

- [`isEmptyString`](../is-empty-string/is-empty-string.md) Reports the empty string only.
- [`isNonEmptyString`](../is-non-empty-string/is-non-empty-string.md) Reports any string that has a code unit.
- [`isString`](../is-string/is-string.md) Reports any string primitive.

