# `pad`

Pads `value` out to `maximumLength` units.

## Import

```ts
import { pad } from "@sgx4u/string";
```

## Signature

```ts
function pad(options: PadOptionsType): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

### `maximumLength`

- **Type:** `number`
- **Required:** yes
- **Default:**
- **Meaning:** The length to reach, in `unit`.

### `padString`

- **Type:** `string`
- **Required:** no
- **Default:** `" "`
- **Meaning:** Text to repeat. An empty string throws.

### `align`

- **Type:** `"start" | "end" | "center"`
- **Required:** no
- **Default:** `"center"`
- **Meaning:** Where the original text sits.

### `unit`

- **Type:** `StringUnitType`
- **Required:** no
- **Default:** `"grapheme"`
- **Meaning:** The unit of `maximumLength`.

## Examples

```ts
pad({ value: "a", maximumLength: 3 });
// " a "
```

## Edge cases

A string that is already long enough is unchanged. A negative `maximumLength` throws `RangeError`.

## Related

- [`padStart`](../pad-start/pad-start.md) Pads the start only.
- [`padEnd`](../pad-end/pad-end.md) Pads the end only.

