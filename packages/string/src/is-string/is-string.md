# `isString`

Reports whether `value` is a string primitive, including an empty string.

## Import

```ts
import { isString } from "@sgx4u/string";
```

## Signature

```ts
function isString(value: unknown): value is string;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
isString("hello");
// true
```

## Edge cases

A boxed `String` returns `false`. An empty string returns `true`.

## Related

- [`isBlank`](../is-blank/is-blank.md) Reports empty text or Unicode whitespace.
- [`isEmptyString`](../is-empty-string/is-empty-string.md) Reports the empty string only.
- [`isNonEmptyString`](../is-non-empty-string/is-non-empty-string.md) Reports any string that has a code unit.

