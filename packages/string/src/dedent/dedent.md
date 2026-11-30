# `dedent`

Removes the common leading indent and one leading and trailing newline.

## Import

```ts
import { dedent } from "@sgx4u/string";
```

## Signature

```ts
function dedent(value: unknown): string | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
dedent("\n  a\n    b\n");
// "a\n  b"
```

## Edge cases

A non-string returns `undefined`. Blank lines do not change the common indent.

## Related

- [`stripIndent`](../strip-indent/strip-indent.md) Removes the common indent and keeps a first line that has none.
- [`indent`](../indent/indent.md) Adds an indent to every non-empty line.

