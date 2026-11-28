# `endsWith`

Reports whether a string ends with a search string. `position` is the end index in the chosen unit.

## Import

```ts
import { endsWith } from "@sgx4u/string";
```

## Signature

```ts
function endsWith(options: {
    value: string;
    search: string;
    position?: number;
}): boolean;
```

## Options

### `value`

- **Default:**
- **Meaning:** Text to test. A non-string returns `false`.

### `search`

- **Default:**
- **Meaning:** Text to find at the end index. An empty search matches.

### `position`

- **Default:** the length
- **Meaning:** End index in `unit`, like `String.prototype.endsWith`. A negative position is clamped to 0.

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
endsWith({ value: "hello", search: "lo" });
```

## Edge cases

A non-string returns `false`.
