# `matches`

Reports whether `value` matches `pattern`.

## Import

```ts
import { matches } from "@sgx4u/string";
```

## Signature

```ts
function matches(options: MatchesOptionsType): boolean;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Text to test. A non-string returns `false` and does not throw.

### `pattern`

- **Type:** `string | RegExp`
- **Required:** yes
- **Default:**
- **Meaning:** A string is a literal substring. A `RegExp` is tested on a copy so `lastIndex` stays put.

## Examples

```ts
matches({ value: "hello", pattern: "ell" });
// true
```

## Edge cases

The caller's `RegExp` `lastIndex` is restored. Throws `TypeError` when `pattern` is neither a string nor a `RegExp`.
