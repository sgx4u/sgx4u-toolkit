# `createUnicodeGuard`

Returns the guard functions with `options` bound as the defaults.

## Import

```ts
import { createUnicodeGuard } from "@sgx4u/unicode-guard";
```

## Signature

```ts
function createUnicodeGuard(options?: UnicodeGuardOptions): UnicodeGuard;
```

## Parameters

### `mode`

- **Type:** `"strip" | "detect" | "escape"`
- **Required:** no
- **Default:** `"strip"`
- **Meaning:** Default mode for `guardText`. The other methods keep their own modes.

### `keep`

- **Type:** `KeepPolicy`
- **Required:** no
- **Default:** the `KeepPolicy` defaults
- **Meaning:** Default keep policy. Copied at creation, so later changes to the caller's object do not affect the instance.

### `normalize`

- **Type:** `"NFC" | "NFKC" | false`
- **Required:** no
- **Default:** `false`
- **Meaning:** Default normalization for `guardText` and `stripHiddenCharacters`.

## Examples

```ts
createUnicodeGuard({ mode: "escape" }).guardText("a\u200Bb").text;
// "a<U+200B>b"
```

## Edge cases

A defined field on a later call replaces the bound value. An omitted field, or one set to `undefined`, keeps the bound value. `stripHiddenCharacters` still strips when the bound mode is `"detect"`. `revealHiddenText` takes no options. Two instances do not share option objects, and the package functions stay on their own defaults. A non-object `options`, or an option of the wrong type, throws `TypeError` when the instance is created. A bad option on a later call throws `TypeError` from that call.

## Related

- [`guardText`](../guard-text/guard-text.md) is the same scan without bound defaults.
