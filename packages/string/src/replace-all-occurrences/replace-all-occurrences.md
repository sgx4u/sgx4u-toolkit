# `replaceAllOccurrences`

Replaces every match of `pattern` with `replacement`.

## Import

```ts
import { replaceAllOccurrences } from "@sgx4u/string";
```

## Signature

```ts
function replaceAllOccurrences(
    options: ReplaceAllOccurrencesOptionsType,
): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Text to edit. A non-string returns `undefined`.

### `pattern`

- **Type:** `string | RegExp`
- **Required:** yes
- **Default:**
- **Meaning:** A string is a literal match. A `RegExp` is copied with the global flag.

### `replacement`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Literal replacement. `$` is not a token.

## Examples

```ts
replaceAllOccurrences({ value: "a-a", pattern: "-", replacement: "_" });
// "a_a"
```

## Edge cases

An empty string pattern matches nothing and returns `value` unchanged. `$` in `replacement` is literal for both a string pattern and a `RegExp`. A copied `RegExp` does not change the caller's `lastIndex`. Throws `TypeError` when `pattern` is neither a string nor a `RegExp`.
