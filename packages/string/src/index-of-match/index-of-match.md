# `indexOfMatch`

Returns the unit index of a search string, or -1. A non-string returns `undefined`, not -1.

## Import

```ts
import { indexOfMatch } from "@sgx4u/string";
```

## Signature

```ts
function indexOfMatch(options: {
    value: string;
    search: string;
    fromIndex?: number;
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

- **Default:** `0`
- **Meaning:** Start index in `unit`. A negative index is clamped to 0.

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
indexOfMatch({ value: "hello", search: "ll" });
```

## Edge cases

A non-string is `undefined` so a bad input is not confused with not found.
