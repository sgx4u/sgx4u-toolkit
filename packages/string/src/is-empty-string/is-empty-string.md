# `isEmptyString`

Reports whether `value` is exactly the empty string.

## Import

```ts
import { isEmptyString } from "@sgx4u/string";
```

## Signature

```ts
function isEmptyString(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
isEmptyString("");
// true
```

## Edge cases

Whitespace returns `false`. Only `""` returns `true`.

## Related

- [`isBlank`](../is-blank/is-blank.md) Reports empty text or Unicode whitespace.
- [`isNonEmptyString`](../is-non-empty-string/is-non-empty-string.md) Reports any string that has a code unit.
- [`isString`](../is-string/is-string.md) Reports any string primitive.

