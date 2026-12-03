# `endsWith`

Reports whether `value` ends with `search` at `position`.

## Import

```ts
import { endsWith } from "@sgx4u/string";
```

## Signature

```ts
function endsWith(options: EndsWithOptionsType): boolean;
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
- **Meaning:** Text to find at the end index. An empty search matches.

### `position`

- **Type:** `number`
- **Required:** no
- **Default:** the length
- **Meaning:** End index in `unit`, like `String.prototype.endsWith`. A negative position is clamped to 0.

### `unit`

- **Type:** `StringUnitType`
- **Required:** no
- **Default:** `"grapheme"`
- **Meaning:** `"grapheme"`, `"codePoint"`, or `"codeUnit"`.

### `ignoreCase`

- **Type:** `boolean`
- **Required:** no
- **Default:** false
- **Meaning:** Ignore case and keep accents.

### `locale`

- **Type:** `LocaleArgumentType`
- **Required:** no
- **Default:** the runtime locale
- **Meaning:** Locale for the collator and grapheme boundaries.

## Examples

```ts
endsWith({ value: "hello", search: "lo" });
// true
```

## Edge cases

A non-string returns `false`. Throws `RangeError` when `position` is not an integer or `unit` is unknown. Throws `TypeError` when `search` is not a string.

## Related

- [`startsWith`](../starts-with/starts-with.md) Checks the start.
