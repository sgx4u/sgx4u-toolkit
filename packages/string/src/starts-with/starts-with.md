# `startsWith`

Reports whether `value` starts with `search` at `position`.

## Import

```ts
import { startsWith } from "@sgx4u/string";
```

## Signature

```ts
function startsWith(options: StartsWithOptionsType): boolean;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Text to test. A non-string returns `false`.

### `search`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Text to find at `position`. An empty search matches.

### `position`

- **Type:** `number`
- **Required:** no
- **Default:** 0
- **Meaning:** Start index in `unit`. A negative position is clamped to 0.

### `unit`

- **Type:** `StringUnitType`
- **Required:** no
- **Default:** `"grapheme"`
- **Meaning:** `"grapheme"`, `"codePoint"`, or `"codeUnit"`.

### `ignoreCase`

- **Type:** `boolean`
- **Required:** no
- **Default:** false
- **Meaning:** Ignore case and keep accents, using sensitivity `"accent"`.

### `locale`

- **Type:** `LocaleArgumentType`
- **Required:** no
- **Default:** the runtime locale
- **Meaning:** Locale for the collator and grapheme boundaries.

## Examples

```ts
startsWith({ value: "hello", search: "he" });
// true
```

## Edge cases

A non-string returns `false`. Throws `RangeError` when `position` is not an integer or `unit` is unknown. Throws `TypeError` when `search` is not a string.

## Related

- [`endsWith`](../ends-with/ends-with.md) Checks the end.
