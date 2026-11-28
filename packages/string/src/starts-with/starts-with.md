# `startsWith`

Reports whether a string starts with a search string. `position` is counted in the chosen unit.

## Import

```ts
import { startsWith } from "@sgx4u/string";
```

## Signature

```ts
function startsWith(options: {
    value: string;
    search: string;
    position?: number;
    ignoreCase?: boolean;
}): boolean;
```

## Options

### `value`

- **Default:**
- **Meaning:** Text to test. A non-string returns `false`.

### `search`

- **Default:**
- **Meaning:** Text to find at `position`. An empty search matches.

### `position`

- **Default:** `0`
- **Meaning:** Start index in `unit`. A negative position is clamped to 0.

### `unit`

- **Default:** `"grapheme"`
- **Meaning:** `"grapheme"`, `"codePoint"`, or `"codeUnit"`.

### `ignoreCase`

- **Default:** `false`
- **Meaning:** Ignore case and keep accents, using sensitivity `"accent"`.

### `locale`

- **Default:** the runtime locale
- **Meaning:** Locale for the collator and grapheme boundaries.

## Examples

```ts
startsWith({ value: "hello", search: "he" });
```

## Edge cases

A non-string returns `false`.
