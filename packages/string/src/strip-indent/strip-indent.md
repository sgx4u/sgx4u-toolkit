# `stripIndent`

Removes the common indent and keeps a first line that has no indent.

## Import

```ts
import { stripIndent } from "@sgx4u/string";
```

## Signature

```ts
function stripIndent(value: unknown): string | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
stripIndent("a\n  b");
// "a\nb"
```

## Edge cases

A non-string returns `undefined`.

## Related

- [`dedent`](../dedent/dedent.md) Removes the common indent and one surrounding newline.
- [`indent`](../indent/indent.md) Adds an indent to every non-empty line.

