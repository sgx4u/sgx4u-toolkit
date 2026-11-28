# `includesAll`

Reports whether a string contains every search string.

## Import

```ts
import { includesAll } from "@sgx4u/string";
```

## Signature

```ts
function includesAll(options: {
    value: string;
    searches: readonly string[];
}): boolean;
```

## Options

### `value`

- **Default:**
- **Meaning:** Text to test. A non-string returns `false`.

### `searches`

- **Default:**
- **Meaning:** Strings that must all occur. An empty list returns `true`. A non-string entry throws `TypeError`.

### `ignoreCase`

- **Default:** `false`
- **Meaning:** Passed through to each search.

### `locale`

- **Default:** the runtime locale
- **Meaning:** Locale used when `ignoreCase` is true.

## Examples

```ts
includesAll({ value: "hello", searches: ["he", "lo"] });
```

## Edge cases

A non-string search throws `TypeError`.
