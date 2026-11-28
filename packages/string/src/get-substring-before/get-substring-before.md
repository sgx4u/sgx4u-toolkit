# `getSubstringBefore`

Returns the text on one side of a separator. When the separator is missing, the result is empty or the whole string.

## Import

```ts
import { getSubstringBefore } from "@sgx4u/string";
```

## Signature

```ts
function getSubstringBefore(options: {
    value: string;
    separator: string;
    missing?: "empty" | "whole";
}): string | undefined;
```

## Options

### `value`

- **Default:**
- **Meaning:** Text to search. A non-string returns `undefined`.

### `separator`

- **Default:**
- **Meaning:** The first match is the cut.

### `missing`

- **Default:** `"empty"`
- **Meaning:** `"empty"` returns `""`. `"whole"` returns `value`.

## Examples

```ts
getSubstringBefore({ value: "a-b", separator: "-" });
```

## Edge cases

`missing: "whole"` returns the original string when the separator is absent.
