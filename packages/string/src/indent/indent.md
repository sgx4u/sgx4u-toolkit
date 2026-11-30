# `indent`

Prefixes every non-empty line with `character` repeated `count` times.

## Import

```ts
import { indent } from "@sgx4u/string";
```

## Signature

```ts
function indent(options: IndentOptionsType): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

### `count`

- **Type:** `number`
- **Required:** no
- **Default:** 1
- **Meaning:** How many times to repeat `character`.

### `character`

- **Type:** `string`
- **Required:** no
- **Default:** `" "`
- **Meaning:** The indent character.

## Examples

```ts
indent({ value: "a\nb" });
// " a\n b"
```

## Edge cases

A negative `count` throws `RangeError`. An option with the wrong type throws `TypeError`. Empty lines stay empty.

## Related

- [`dedent`](../dedent/dedent.md) Removes the common indent and one surrounding newline.
- [`stripIndent`](../strip-indent/strip-indent.md) Removes the common indent and keeps a first line that has none.
