# `escapeRegExp`

Escapes `value` so it can be pasted into a regular expression as text.

## Import

```ts
import { escapeRegExp } from "@sgx4u/string";
```

## Signature

```ts
function escapeRegExp(value: unknown): string | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
escapeRegExp("a.b"); // "\\x61\\.b" on a runtime with RegExp.escape
```

## Edge cases

A non-string returns `undefined`. The first character, when it is a digit or an ASCII letter, is written as `\xHH` so the result stays literal after `\0` or `\c`.

