# `includes`

Reports whether a string contains a search string.

## Import

```ts
import { includes } from "@sgx4u/string";
```

## Signature

```ts
function includes(options: {
    value: string;
    search: string;
    ignoreCase?: boolean;
}): boolean;
```

## Options

### `value`

- **Default:**
- **Meaning:** Text to test. A non-string returns `false`.

### `search`

- **Default:**
- **Meaning:** Literal substring to find.

### `ignoreCase`

- **Default:** `false`
- **Meaning:** Compare with locale lowercasing.

### `locale`

- **Default:** the runtime locale
- **Meaning:** Locale used when `ignoreCase` is true.

## Examples

```ts
includes({ value: "hello", search: "ell" });
```

## Edge cases

A non-string returns `false`.
