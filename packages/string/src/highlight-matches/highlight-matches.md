# `highlightMatches`

Wraps literal matches of `query` with `prefix` and `suffix`.

## Import

```ts
import { highlightMatches } from "@sgx4u/string";
```

## Signature

```ts
function highlightMatches(value: string): string | undefined;
function highlightMatches(
    options: HighlightMatchesOptionsType,
): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

### `query`

- **Type:** `string`
- **Required:** no
- **Default:** `""`
- **Meaning:** The text to wrap. An empty query leaves the text unchanged.

### `ignoreCase`

- **Type:** `boolean`
- **Required:** no
- **Default:** true
- **Meaning:** When `true`, matches ignore case.

### `escapeValue`

- **Type:** `boolean`
- **Required:** no
- **Default:** true
- **Meaning:** When `true`, `&`, `<`, `>`, `"`, and `'` are escaped before the match is wrapped.

### `prefix`

- **Type:** `string`
- **Required:** no
- **Default:** `"<mark>"`
- **Meaning:** Text inserted before each match.

### `suffix`

- **Type:** `string`
- **Required:** no
- **Default:** `"</mark>"`
- **Meaning:** Text inserted after each match.

## Examples

```ts
highlightMatches({ value: "hello", query: "ell" });
// "h<mark>ell</mark>o"
```

## Edge cases

The default prefix is `<mark>` and the default suffix is `</mark>`. Throws `TypeError` when an option has the wrong type.
