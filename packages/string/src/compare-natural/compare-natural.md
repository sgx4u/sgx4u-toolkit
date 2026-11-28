# `compareNatural`

Compares two strings with numeric collation, so `a2` sorts before `a10`.

## Import

```ts
import { compareNatural } from "@sgx4u/string";
```

## Signature

```ts
function compareNatural(options: {
    first: string;
    second: string;
}): -1 | 0 | 1 | undefined;
```

## Options

### `first`

- **Default:**
- **Meaning:** Left-hand string. A non-string returns `undefined`.

### `second`

- **Default:**
- **Meaning:** Right-hand string. A non-string returns `undefined`.

### `locale`

- **Default:** the runtime locale
- **Meaning:** Locale passed to a numeric collator.

### `sensitivity`

- **Default:** `"variant"`
- **Meaning:** Collator sensitivity. Numeric comparison is always on.

## Examples

```ts
compareNatural({ first: "a2", second: "a10" });
```

## Edge cases

A non-string returns `undefined`.
