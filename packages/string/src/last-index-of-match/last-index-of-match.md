# `lastIndexOfMatch`

Returns the last unit index of a search string, or -1. A non-string returns `undefined`.

## Import

```ts
import { lastIndexOfMatch } from "@sgx4u/string";
```

## Signature

```ts
function lastIndexOfMatch(options: {
    value: string;
    search: string;
}): number | undefined;
```

## Options

### `value`

- **Default:**
- **Meaning:** Text to search. A non-string returns `undefined`, not `-1`.

### `search`

- **Default:**
- **Meaning:** Text to find. An empty search matches at `fromIndex`.

### `fromIndex`

- **Default:** the length
- **Meaning:** Highest start index to accept. A negative index is clamped to 0.

### `unit`

- **Default:** `"grapheme"`
- **Meaning:** `"grapheme"`, `"codePoint"`, or `"codeUnit"`.

### `ignoreCase`

- **Default:** `false`
- **Meaning:** Ignore case and keep accents.

### `locale`

- **Default:** the runtime locale
- **Meaning:** Locale for the collator and grapheme boundaries.

## Examples

```ts
lastIndexOfMatch({ value: "ababa", search: "ba" });
```

## Edge cases

A non-string returns `undefined`, not -1.
