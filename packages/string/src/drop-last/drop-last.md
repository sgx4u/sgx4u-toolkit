# `dropLast`

Returns part of a string measured in graphemes by default. A count of 0 returns the string unchanged.

## Import

```ts
import { dropLast } from "@sgx4u/string";
```

## Signature

```ts
function dropLast(options: {
    value: string;
    count: number;
}): string | undefined;
```

## Options

### `value`

- **Default:**
- **Meaning:** Text to read. A non-string returns `undefined`.

### `count`

- **Default:**
- **Meaning:** How many units to remove from the end. `0` returns the string unchanged.

### `unit`

- **Default:** `"grapheme"`
- **Meaning:** `"grapheme"`, `"codePoint"`, or `"codeUnit"`.

## Examples

```ts
dropLast({ value: "hello", count: 2 });
```

## Edge cases

A negative count throws `RangeError`.
